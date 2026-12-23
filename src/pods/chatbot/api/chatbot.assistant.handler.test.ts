import { beforeEach, describe, expect, it, vi } from "vitest";

// T-24a · AC-21 (specs/001-lebauto.md): `/api/chat` de punta a punta, con la IA y la base de datos sustituidas.
const mocks = vi.hoisted(() => ({ streamChat: vi.fn(), getCachedStock: vi.fn(), searchCarDocuments: vi.fn() }));
vi.mock("@/core/ai", async () => ({ ...(await import("@/core/ai/ai-error")), streamChat: mocks.streamChat }));
vi.mock("./chatbot.assistant.api", () => mocks);
const { AiUnavailableError } = await import("@/core/ai/ai-error");
const { handleAssistantRequest } = await import("./chatbot.assistant.handler");

let ip = 0;
const post = (body: unknown, headers: Record<string, string> = {}, signal?: AbortSignal) =>
  new Request("http://lebauto.test/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", host: "lebauto.test", origin: "http://lebauto.test", "x-real-ip": `ip-${ip}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
    signal,
  });
const send = (...args: Parameters<typeof post>) => handleAssistantRequest(post(...args));

beforeEach(() => {
  ip += 1;
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.getCachedStock.mockResolvedValue({ rows: [], total: 0 });
  mocks.searchCarDocuments.mockResolvedValue([]);
  mocks.streamChat.mockImplementation(async function* () {
    yield "Ho";
    yield "la";
  });
});

describe("handleAssistantRequest (AC-21)", () => {
  it("responde en texto plano y sin caché", async () => {
    const response = await send({ question: "¿Tenéis eléctricos?" });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.text()).resolves.toBe("Hola");
    expect(mocks.streamChat.mock.calls[0][0].maxTokens).toBeLessThanOrEqual(500);
  });

  it.each([
    ["JSON roto", "{", {}],
    ["sin pregunta", {}, {}],
    ["pregunta demasiado larga", { question: "a".repeat(501) }, {}],
    ["otro tipo de contenido", { question: "hola" }, { "content-type": "text/plain" }],
  ])("400 en español: %s", async (_name, body, headers) => {
    const response = await send(body, headers);
    expect(response.status).toBe(400);
    expect((await response.json()).error).toContain("Escríbela de nuevo");
    expect(mocks.streamChat).not.toHaveBeenCalled();
  });

  it("los enlaces a coches se comprueban con el stock: fuera la ficha inventada, dentro la que falta", async () => {
    mocks.getCachedStock.mockResolvedValue({ rows: [{ slug: "leon-1", brand: "SEAT", model: "León", variant: null, year: 2021, mileage: 61000 }], total: 1 });
    mocks.streamChat.mockImplementation(async function* () {
      yield "Hay un SEAT León y un [Audi A4](/coches-segunda-mano/inventado).";
    });
    const text = await (await send({ question: "hola" })).text();
    expect(text).toMatch(/^Hay un SEAT León y un Audi A4\.\n/);
    expect(text).toContain("[SEAT León](/coches-segunda-mano/leon-1)");
  });

  it("400 si el cuerpo pasa del tope aunque no diga su tamaño, sin leerlo entero", async () => {
    let sent = 0;
    const cancel = vi.fn();
    const body = new ReadableStream<Uint8Array>({
      pull: (controller) => {
        sent += 1;
        controller.enqueue(new Uint8Array(16_000).fill(32));
      },
      cancel,
    });
    const request = new Request("http://lebauto.test/api/chat", { method: "POST", headers: post({}).headers, body, duplex: "half" } as RequestInit);
    expect(request.headers.get("content-length")).toBeNull();
    expect((await handleAssistantRequest(request)).status).toBe(400);
    expect(cancel).toHaveBeenCalledOnce();
    expect(sent).toBeLessThan(10);
  });

  it("403 desde otra web", async () => {
    expect((await send({ question: "hola" }, { origin: "https://otra.test" })).status).toBe(403);
  });

  it("429 con Retry-After a la undécima pregunta seguida de la misma IP", async () => {
    for (let i = 0; i < 10; i++) expect((await send({ question: "hola" })).status).toBe(200);
    const response = await send({ question: "hola" });
    expect(response.status).toBe(429);
    expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(mocks.streamChat).toHaveBeenCalledTimes(10);
  });

  it.each([
    ["la IA", () => mocks.streamChat.mockImplementation(async function* () { throw new AiUnavailableError("OpenRouter: HTTP 429"); })],
    ["el stock", () => mocks.getCachedStock.mockRejectedValue(new Error("detalle interno"))],
  ])("503 genérico si falla %s, sin nada interno ni la pregunta en respuesta y registros", async (_name, breakIt) => {
    breakIt();
    const response = await send({ question: "pregunta privada" });
    expect(response.status).toBe(503);
    const seen = (await response.text()) + JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(seen).not.toMatch(/privada|interno/);
    expect(seen).toContain("no está disponible");
  });

  it("si se corta a mitad, el stream acaba en error y no como una respuesta completa", async () => {
    mocks.streamChat.mockImplementation(async function* () {
      yield "Ho";
      throw new AiUnavailableError("OpenRouter: error a mitad (502)");
    });
    await expect((await send({ question: "hola" })).text()).rejects.toThrow();
  });

  it("si el usuario se va antes del primer texto, se cancela la petición a la IA y no se registra como fallo", async () => {
    let aiSignal: AbortSignal | undefined;
    mocks.streamChat.mockImplementation(async function* ({ signal }: { signal: AbortSignal }) {
      aiSignal = signal;
      await new Promise((_, reject) => signal.addEventListener("abort", () => reject(new AiUnavailableError("petición fallida"))));
    });
    const user = new AbortController();
    const response = send({ question: "hola" }, {}, user.signal);
    await vi.waitFor(() => expect(aiSignal).toBeDefined());
    user.abort();
    expect((await response).status).toBe(503);
    expect(aiSignal?.aborted).toBe(true);
    expect(console.error).not.toHaveBeenCalled();
  });

  it("si el usuario deja de leer, se cancela la petición a la IA", async () => {
    let aiSignal: AbortSignal | undefined;
    mocks.streamChat.mockImplementation(async function* ({ signal }: { signal: AbortSignal }) {
      aiSignal = signal;
      while (true) yield "a";
    });
    await (await send({ question: "hola" })).body?.cancel();
    expect(aiSignal?.aborted).toBe(true);
  });
});
