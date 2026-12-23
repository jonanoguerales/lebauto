import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchAssistantAnswer } from "./chatbot.assistant.client";

// T-24b · AC-21 (specs/001-lebauto.md): el navegador lee la respuesta de `/api/chat`. No sale a la red.
const fetchMock = vi.fn<typeof fetch>();
const encoder = new TextEncoder();
let user: AbortController;
const read = () => Array.fromAsync(fetchAssistantAnswer({ question: "hola", history: [] }, user.signal));
/** Respuesta abierta: manda los trozos y se queda esperando; se rompe al abortar, como la de verdad. */
const open = (...chunks: string[]) =>
  fetchMock.mockImplementation(async (_url, init) =>
    new Response(new ReadableStream<Uint8Array>({
      start(controller) {
        chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
        init?.signal?.addEventListener("abort", () => controller.error(init.signal?.reason));
      },
    })),
  );

beforeEach(() => {
  user = new AbortController();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("fetch", fetchMock.mockReset());
});
afterEach(() => {
  expect(vi.getTimerCount()).toBe(0);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("fetchAssistantAnswer (AC-21)", () => {
  it("manda la pregunta y entrega el texto según llega, aunque un carácter venga partido", async () => {
    const bytes = encoder.encode("añil");
    fetchMock.mockResolvedValue(new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, 2));
        controller.enqueue(bytes.slice(2));
        controller.close();
      },
    })));
    expect((await read()).join("")).toBe("añil");
    expect(fetchMock.mock.calls[0]).toMatchObject(["/api/chat", { method: "POST", body: '{"question":"hola","history":[]}' }]);
  });

  it.each([429, 503])("con un %s enseña el aviso del servidor", async (status) => {
    fetchMock.mockResolvedValue(Response.json({ error: "Aviso en español." }, { status }));
    await expect(read()).rejects.toThrow("Aviso en español.");
  });

  it.each([
    ["la red se corta", () => fetchMock.mockRejectedValue(new TypeError("Failed to fetch")), /Comprueba tu conexión/],
    ["contesta otro servidor", () => fetchMock.mockResolvedValue(new Response("<html>", { status: 502 })), /no está disponible/],
  ])("si %s, lo dice en español", async (_name, breakIt, message) => {
    breakIt();
    await expect(read()).rejects.toThrow(message);
  });

  it("deja de esperar tras 30 segundos sin texto, contados desde el último trozo", async () => {
    open("Ho");
    const answer = fetchAssistantAnswer({ question: "hola", history: [] }, user.signal);
    await expect(answer.next()).resolves.toMatchObject({ value: "Ho" });
    const next = expect(answer.next()).rejects.toThrow("tardando demasiado");
    await vi.advanceTimersByTimeAsync(29_000);
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1_000);
    await next;
  });

  it("cada trozo reinicia la espera", async () => {
    let body!: ReadableStreamDefaultController<Uint8Array>;
    fetchMock.mockResolvedValue(new Response(new ReadableStream<Uint8Array>({ start: (controller) => void (body = controller) })));
    const answer = read();
    for (const chunk of ["a", "b", "c"]) {
      await vi.advanceTimersByTimeAsync(20_000);
      body.enqueue(encoder.encode(chunk));
      await vi.advanceTimersByTimeAsync(0);
      expect(fetchMock.mock.calls[0][1]?.signal?.aborted, chunk).toBe(false);
    }
    body.close();
    await expect(answer).resolves.toEqual(["a", "b", "c"]);
  });

  it("al detenerla se cancela la petición", async () => {
    open("Ho");
    const result = expect(read()).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(0);
    user.abort();
    await result;
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});
