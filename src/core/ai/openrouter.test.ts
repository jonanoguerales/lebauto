import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// T-24a · AC-21 (specs/001-lebauto.md): cliente de OpenRouter. No sale a la red: `fetch` está sustituido.
const env = vi.hoisted(() => ({ OPENROUTER_API_KEY: "clave-de-prueba", OPENROUTER_MODEL: undefined as string | undefined }));
vi.mock("@/core/env", () => ({
  getServerEnv: () => env,
  requireServerEnv: (key: keyof typeof env) => {
    if (!env[key]) throw new Error(`Falta ${key}`);
    return env[key];
  },
}));
const { getChatModels, streamChat } = await import("./openrouter");

const fetchMock = vi.fn<typeof fetch>();
const sse = (...events: unknown[]) =>
  new Response(events.map((e) => `data: ${typeof e === "string" ? e : JSON.stringify(e)}\n\n`).join(""));
const text = (content: string, finish_reason: string | null = null) => ({ choices: [{ delta: { content }, finish_reason }] });
const ask = (signal = new AbortController().signal) =>
  Array.fromAsync(streamChat({ messages: [{ role: "user", content: "hola" }], maxTokens: 100, signal }));

beforeEach(() => {
  env.OPENROUTER_API_KEY = "clave-de-prueba";
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("streamChat (AC-21)", () => {
  it("entrega el texto por trozos y pide como mucho tres modelos con tope de tokens", async () => {
    fetchMock.mockResolvedValue(sse(text("Ho"), text("la"), text("", "stop"), { choices: [], usage: {} }, "[DONE]"));
    await expect(ask()).resolves.toEqual(["Ho", "la"]);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body).toMatchObject({ max_tokens: 100, stream: true, reasoning: { enabled: false } });
    expect(body.models).toHaveLength(3);
  });

  it("marca con puntos suspensivos la respuesta cortada por el tope de tokens", async () => {
    fetchMock.mockResolvedValue(sse(text("Tenemos", "length"), "[DONE]"));
    await expect(ask()).resolves.toEqual(["Tenemos", "…"]);
  });

  it.each([
    ["HTTP 429", () => new Response('{"error":{"message":"interno"}}', { status: 429 })],
    ["error a mitad \\(502\\)", () => sse(text("Ho"), { error: { code: 502, message: "interno" }, choices: [] })],
    ["error a mitad \\(sin código\\)", () => sse(text("Ho"), { choices: [{ delta: { content: "" }, finish_reason: "error" }] })],
    ["error a mitad \\(rate_limited\\)", () => sse({ error: { code: "rate_limited" } })],
    ["error a mitad \\(sin código\\)", () => sse({ error: { code: "texto interno con lo preguntado" } })],
    ["formato inesperado", () => sse("{roto")],
    ["cortada", () => sse(text("Ho"))],
    ["vacía", () => sse(text("", "stop"), "[DONE]")],
  ])("falla con un mensaje propio: %s", async (message, response) => {
    fetchMock.mockImplementation(async () => response());
    const failure = expect(ask()).rejects;
    await failure.toMatchObject({ name: "AiUnavailableError", message: expect.stringMatching(message) });
    await expect(ask()).rejects.not.toThrow(/interno/);
  });

  it("sin clave no llama a la red", async () => {
    env.OPENROUTER_API_KEY = "";
    await expect(ask()).rejects.toMatchObject({ name: "AiUnavailableError" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // Como el fetch real: se queda esperando y rechaza al abortar la señal.
  const hang = () =>
    fetchMock.mockImplementation(
      (_url, init) => new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason))),
    );

  it("se rinde si el primer texto no llega a tiempo", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    hang();
    const result = expect(ask()).rejects.toThrow("tiempo agotado");
    await vi.advanceTimersByTimeAsync(20_000);
    await result;
  });

  it("corta una respuesta que no acaba nunca", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    fetchMock.mockImplementation(async (_url, init) => {
      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(text("bla"))}\n\n`));
          init?.signal?.addEventListener("abort", () => controller.error(init.signal?.reason));
        },
      });
      return new Response(body);
    });
    const result = expect(ask()).rejects.toThrow("tiempo agotado");
    await vi.advanceTimersByTimeAsync(45_000);
    await result;
  });

  it("con el primer texto ya recibido, el límite del primero no corta la respuesta", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let body!: ReadableStreamDefaultController<Uint8Array>;
    const send = (event: unknown) => body.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`));
    fetchMock.mockImplementation(async (_url, init) => {
      init?.signal?.addEventListener("abort", () => body.error(init.signal?.reason));
      return new Response(new ReadableStream<Uint8Array>({ start: (controller) => void (body = controller) }));
    });
    const answer = streamChat({ messages: [], maxTokens: 100, signal: new AbortController().signal });
    const first = answer.next();
    await vi.advanceTimersByTimeAsync(0);
    send(text("Ho"));
    await expect(first).resolves.toMatchObject({ value: "Ho" });
    const second = answer.next();
    await vi.advanceTimersByTimeAsync(30_000);
    send(text("la", "stop"));
    await expect(second).resolves.toMatchObject({ value: "la" });
    await answer.return();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("corta la petición cuando el usuario se va", async () => {
    hang();
    const user = new AbortController();
    const result = expect(ask(user.signal)).rejects.toMatchObject({ name: "AiUnavailableError" });
    user.abort();
    await result;
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});

it("AC-21: el modelo configurado va primero, sin repetirse ni pasar de tres", () => {
  const defaults = getChatModels(undefined);
  expect(defaults.every((model) => model.endsWith(":free"))).toBe(true);
  expect(getChatModels("autor/modelo")).toEqual(["autor/modelo", ...defaults.slice(0, 2)]);
  expect(getChatModels(defaults[1])).toEqual([defaults[1], defaults[0], defaults[2]]);
});
