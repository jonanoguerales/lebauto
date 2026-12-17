import { beforeEach, describe, expect, it, vi } from "vitest";

// T-18 · AC-1 (portada con coches y cargadores reales) y AC-27 (los cambios del dashboard se ven: etiquetas que
// invalida updateTag), specs/001-lebauto.md. Una lectura correcta se cachea `hours` (la frescura la da la etiqueta);
// un fallo de Supabase, solo `minutes`, y siempre con una única llamada a cacheLife.
const cacheLife = vi.fn();
const cacheTag = vi.fn();
const from = vi.fn();
vi.mock("next/cache", () => ({ cacheLife: (p: string) => cacheLife(p), cacheTag: (t: string) => cacheTag(t) }));
vi.mock("@/core/supabase/public", () => ({ createPublicClient: () => ({ from }) }));

const { getElectricVehicles, getHomeChargers } = await import("./home.api");

// Query builder de Supabase simulado: cada método encadena y el `await` resuelve la respuesta dada.
function respond(response: { data: unknown; error: unknown }) {
  const builder: Record<string, unknown> = { then: (resolve: (r: unknown) => void) => resolve(response) };
  for (const method of ["select", "eq", "order", "limit", "overrideTypes"]) builder[method] = () => builder;
  from.mockReturnValue(builder);
}

const reads = [
  { name: "getElectricVehicles", read: () => getElectricVehicles(8), tag: "cars" },
  { name: "getHomeChargers", read: () => getHomeChargers(), tag: "chargers" },
];

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe.each(reads)("$name", ({ read, tag }) => {
  it(`lleva la etiqueta «${tag}» y, si Supabase responde, se cachea hours`, async () => {
    respond({ data: [{ id: "1" }], error: null });
    await expect(read()).resolves.toEqual([{ id: "1" }]);
    expect(cacheTag).toHaveBeenCalledWith(tag);
    expect(cacheLife.mock.calls).toEqual([["hours"]]);
  });

  it("si Supabase devuelve error: lista vacía cacheada solo minutes", async () => {
    respond({ data: null, error: { message: "fallo" } });
    await expect(read()).resolves.toEqual([]);
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
  });

  it("si la petición lanza: lista vacía cacheada solo minutes", async () => {
    from.mockImplementation(() => {
      throw new Error("red caída");
    });
    await expect(read()).resolves.toEqual([]);
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
  });
});
