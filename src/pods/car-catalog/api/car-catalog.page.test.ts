import { beforeEach, describe, expect, it, vi } from "vitest";

// T-19b · AC-3 a AC-6 (página filtrada y contador), AC-8 (el listado sale en el HTML con una consulta cacheada) y
// AC-27 (los cambios del dashboard se ven: etiqueta `cars`, que invalida updateTag), specs/001-lebauto.md.
// Cliente anónimo; lectura correcta cacheada `hours`, fallo solo `minutes`, siempre con una única llamada a cacheLife.
const cacheLife = vi.fn();
const cacheTag = vi.fn();
const from = vi.fn();
vi.mock("next/cache", () => ({ cacheLife: (p: string) => cacheLife(p), cacheTag: (t: string) => cacheTag(t) }));
vi.mock("@/core/supabase/public", () => ({ createPublicClient: () => ({ from }) }));

const { getCatalogPage } = await import("./car-catalog.api");

// Query builder de Supabase simulado: cada método encadena (y se registra) y el `await` resuelve la respuesta dada.
function builder(response: { data?: unknown; count?: number | null; error: unknown }) {
  const calls: [string, unknown[]][] = [];
  const query: Record<string, unknown> = { calls, then: (resolve: (r: unknown) => void) => resolve(response) };
  for (const method of ["select", "filter", "or", "order", "range", "overrideTypes"])
    query[method] = (...args: unknown[]) => {
      calls.push([method, args]);
      return query;
    };
  return query as typeof query & { calls: typeof calls };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("getCatalogPage", () => {
  it("AC-4/AC-6: filtra y pagina en Supabase, devuelve filas y total exacto, etiqueta cars y cacheado hours", async () => {
    const rows = [{ id: "1", car_images: [] }];
    const query = builder({ data: rows, count: 30, error: null });
    from.mockReturnValueOnce(query);

    await expect(getCatalogPage({ fuel: ["Eléctrico"] }, "recent", 2)).resolves.toEqual({ rows, total: 30 });
    expect(from).toHaveBeenCalledWith("cars");
    expect(query.calls).toContainEqual(["filter", ["fuel", "in", '("Eléctrico")']]);
    expect(query.calls).toContainEqual(["range", [12, 23]]);
    expect(cacheTag).toHaveBeenCalledWith("cars");
    expect(cacheLife.mock.calls).toEqual([["hours"]]);
  });

  it("AC-4: la misma lista de valores en otro orden produce la misma consulta (misma entrada de caché)", async () => {
    const first = builder({ data: [], count: 0, error: null });
    const second = builder({ data: [], count: 0, error: null });
    from.mockReturnValueOnce(first).mockReturnValueOnce(second);

    await getCatalogPage({ fuel: ["Gasolina", "Eléctrico"] }, "recent", 1);
    await getCatalogPage({ fuel: ["Eléctrico", "Gasolina"] }, "recent", 1);
    expect(first.calls).toEqual(second.calls);
  });

  it("AC-6: página fuera de rango (PGRST103): sin filas pero con el total, cacheado hours", async () => {
    from
      .mockReturnValueOnce(builder({ data: null, count: null, error: { code: "PGRST103", message: "rango" } }))
      .mockReturnValueOnce(builder({ count: 7, error: null }));

    await expect(getCatalogPage({}, "recent", 9)).resolves.toEqual({ rows: [], total: 7 });
    expect(cacheLife.mock.calls).toEqual([["hours"]]);
  });

  it("AC-7: si Supabase devuelve error, página vacía cacheada solo minutes", async () => {
    from.mockReturnValueOnce(builder({ data: null, count: null, error: { code: "PGRST116", message: "fallo" } }));

    await expect(getCatalogPage({}, "recent", 1)).resolves.toEqual({ rows: [], total: 0 });
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
  });

  it("AC-7: si la petición lanza, página vacía cacheada solo minutes", async () => {
    from.mockImplementationOnce(() => {
      throw new Error("red caída");
    });

    await expect(getCatalogPage({}, "recent", 1)).resolves.toEqual({ rows: [], total: 0 });
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
  });
});
