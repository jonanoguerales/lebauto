import { beforeEach, describe, expect, it, vi } from "vitest";

// T-24a · AC-21 (specs/001-lebauto.md): datos que recibe la IA.
const db = vi.hoisted(() => ({ overrideTypes: vi.fn(), rpc: vi.fn(), abortSignal: vi.fn(), cacheTag: vi.fn(), getEmbedding: vi.fn() }));
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: db.cacheTag }));
vi.mock("@/core/ai", async () => ({
  ...(await import("@/core/ai/ai-error")),
  ...(await import("@/core/ai/abort-after")),
  getEmbedding: db.getEmbedding,
}));
vi.mock("@/core/supabase/public", () => {
  const query = { select: () => query, order: () => query, range: () => query, overrideTypes: db.overrideTypes };
  return { createPublicClient: () => ({ from: () => query, rpc: db.rpc }) };
});
const { getCachedStock, searchCarDocuments } = await import("./chatbot.assistant.api");

const { signal } = new AbortController();
const docs = [{ file_name: "tesla", content: "Vehículo: Tesla" }];

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  db.rpc.mockReturnValue({ abortSignal: db.abortSignal });
  db.getEmbedding.mockResolvedValue([0.1]);
});

describe("getCachedStock (AC-21)", () => {
  it("devuelve los coches con el total real y se invalida con ellos", async () => {
    db.overrideTypes.mockResolvedValue({ data: [{ brand: "Tesla" }], count: 90, error: null });
    await expect(getCachedStock()).resolves.toEqual({ rows: [{ brand: "Tesla" }], total: 90 });
    expect(db.cacheTag).toHaveBeenCalledWith("cars");
  });

  it("si falla la base de datos lanza: una lista vacía parecería que no hay coches", async () => {
    db.overrideTypes.mockResolvedValue({ data: null, count: null, error: { code: "500" } });
    await expect(getCachedStock()).rejects.toThrow();
  });
});

describe("searchCarDocuments (AC-21)", () => {
  it("busca con un umbral que filtra", async () => {
    db.abortSignal.mockResolvedValue({ data: docs, error: null });
    await expect(searchCarDocuments("un eléctrico", signal)).resolves.toEqual(docs);
    expect(db.rpc.mock.calls[0][1].p_match_threshold).toBeGreaterThan(0);
  });

  it("si la búsqueda no responde, deja de esperar", async () => {
    vi.useFakeTimers();
    db.getEmbedding.mockImplementation(
      (_text, limit: AbortSignal) => new Promise((_, reject) => limit.addEventListener("abort", () => reject(new Error("abortada")))),
    );
    const result = expect(searchCarDocuments("un eléctrico", signal)).resolves.toEqual([]);
    await vi.advanceTimersByTimeAsync(2_500);
    await result;
    vi.useRealTimers();
  });

  it.each([
    ["Hugging Face", () => db.getEmbedding.mockRejectedValue(new Error("401 clave"))],
    ["la búsqueda", () => db.abortSignal.mockResolvedValue({ data: null, error: { code: "42883", message: "interno" } })],
  ])("si falla %s sigue sin documentos y no registra la pregunta ni el error", async (_name, breakIt) => {
    breakIt();
    await expect(searchCarDocuments("pregunta privada", signal)).resolves.toEqual([]);
    expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toMatch(/privada|interno|clave/);
  });
});
