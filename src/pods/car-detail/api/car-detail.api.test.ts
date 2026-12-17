import { beforeEach, describe, expect, it, vi } from "vitest";

// T-18 · AC-9/AC-10 (ficha del coche, 404 si no existe) y AC-27 (los cambios del dashboard se ven: etiqueta que invalida updateTag), specs/001-lebauto.md.
// Lectura correcta cacheada `hours` (la frescura la da la etiqueta); fallo de Supabase o slug inexistente solo `minutes`, y siempre
// con una única llamada a cacheLife.
const cacheLife = vi.fn();
const cacheTag = vi.fn();
const from = vi.fn();
vi.mock("next/cache", () => ({ cacheLife: (p: string) => cacheLife(p), cacheTag: (t: string) => cacheTag(t) }));
vi.mock("@/core/supabase/public", () => ({ createPublicClient: () => ({ from }) }));

const { getCarBySlug } = await import("./car-detail.api");

// Query builder de Supabase simulado: cada método encadena y el `await` resuelve la respuesta dada.
function respond(response: { data: unknown; error: unknown }) {
  const builder: Record<string, unknown> = { then: (resolve: (r: unknown) => void) => resolve(response) };
  for (const method of ["select", "eq", "order", "single", "overrideTypes"]) builder[method] = () => builder;
  from.mockReturnValue(builder);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("getCarBySlug", () => {
  it("lleva las etiquetas cars y features y, si Supabase responde, se cachea hours", async () => {
    respond({ data: { id: "1" }, error: null });
    await expect(getCarBySlug("tesla")).resolves.toEqual({ id: "1" });
    expect(cacheTag).toHaveBeenCalledWith("cars");
    expect(cacheTag).toHaveBeenCalledWith("features");
    expect(cacheLife.mock.calls).toEqual([["hours"]]);
  });

  it("si Supabase devuelve error o slug inexistente: null cacheado solo minutes", async () => {
    respond({ data: null, error: { code: "PGRST116", message: "fallo" } });
    await expect(getCarBySlug("tesla")).resolves.toEqual(null);
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
  });

  it("si la petición lanza: null cacheado solo minutes", async () => {
    from.mockImplementation(() => {
      throw new Error("red caída");
    });
    await expect(getCarBySlug("tesla")).resolves.toEqual(null);
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
  });
});
