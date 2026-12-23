import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// T-24b · AC-38, AC-21 (specs/001-lebauto.md): la consulta del stock no puede dejar el chat bloqueado.
const getStockModels = vi.hoisted(() => vi.fn());
vi.mock("./api/chatbot.catalog.actions", () => ({ getStockModels }));
const { readCatalogSearch, readFAQAnswer } = await import("./chatbot.lookup");

beforeEach(() => {
  vi.useFakeTimers();
  getStockModels.mockReset();
});
afterEach(() => {
  expect(vi.getTimerCount()).toBe(0);
  vi.useRealTimers();
});

describe("consulta del stock (AC-38)", () => {
  it.each([
    ["la respuesta frecuente", () => readFAQAnswer("¿A qué hora abrís?"), expect.stringContaining("horario")],
    ["la búsqueda del catálogo", () => readCatalogSearch("Tesla diésel"), { brand: "Tesla", fuel: "Diésel" }],
  ])("si no termina, %s sigue sin ella al cabo de 1,5 s", async (_name, read, expected) => {
    getStockModels.mockReturnValue(new Promise(() => {}));
    const done = vi.fn();
    const result = read().then(done);
    await vi.advanceTimersByTimeAsync(1_499);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await result;
    expect(done).toHaveBeenCalledWith(expected);
  });

  it("si llega a tiempo se usa y si falla se sigue sin ella, sin dejar el temporizador", async () => {
    getStockModels.mockResolvedValue([{ brand: "Aiways", model: "U5" }]);
    await expect(readCatalogSearch("Aiways")).resolves.toEqual({ brand: "Aiways" });
    await expect(readFAQAnswer("¿Qué garantía tiene el Aiways?")).resolves.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    getStockModels.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(readCatalogSearch("Aiways")).resolves.toEqual({});
  });
});
