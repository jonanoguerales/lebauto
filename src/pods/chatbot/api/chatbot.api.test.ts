import { beforeEach, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ overrideTypes: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("next/cache", () => ({ cacheLife: db.cacheLife, cacheTag: db.cacheTag }));
vi.mock("@/core/supabase/public", () => ({
  createPublicClient: () => ({ from: () => ({ select: () => ({ overrideTypes: db.overrideTypes }) }) }),
}));
const { getCachedStockModels } = await import("./chatbot.api");

beforeEach(() => vi.clearAllMocks());

it("AC-38: marcas y modelos en venta sin repetir, invalidados con los coches", async () => {
  const model3 = { brand: "Tesla", model: "Model 3" };
  db.overrideTypes.mockResolvedValue({ data: [model3, { brand: "BMW", model: "i4" }, model3], error: null });
  await expect(getCachedStockModels()).resolves.toEqual([model3, { brand: "BMW", model: "i4" }]);
  expect(db.cacheTag).toHaveBeenCalledWith("cars");
});

it("AC-38: si falla la base de datos, lista vacía que se cachea poco", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  db.overrideTypes.mockResolvedValue({ data: null, error: { message: "x" } });
  await expect(getCachedStockModels()).resolves.toEqual([]);
  expect(db.cacheLife).toHaveBeenCalledWith("minutes");
});
