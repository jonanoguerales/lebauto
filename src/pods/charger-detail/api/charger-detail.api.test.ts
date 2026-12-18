import { beforeEach, describe, expect, it, vi } from "vitest";

// T-18 · AC-12 (ficha de cargador) y AC-27 (los cambios del dashboard se ven: etiqueta que invalida updateTag), specs/001-lebauto.md.
// Lectura correcta cacheada `hours` (la frescura la da la etiqueta); fallo de Supabase o slug inexistente solo `minutes`, y siempre
// con una única llamada a cacheLife.
const cacheLife = vi.fn();
const cacheTag = vi.fn();
const from = vi.fn();
vi.mock("next/cache", () => ({ cacheLife: (p: string) => cacheLife(p), cacheTag: (t: string) => cacheTag(t) }));
vi.mock("@/core/supabase/public", () => ({ createPublicClient: () => ({ from }) }));

const { getChargerBySlug, getChargerStaticParams, CHARGER_PLACEHOLDER_SLUG } = await import("./charger-detail.api");

// Query builder de Supabase simulado: cada método encadena y el `await` resuelve la respuesta dada.
function respond(response: { data: unknown; error: unknown }) {
  const builder: Record<string, unknown> = { then: (resolve: (r: unknown) => void) => resolve(response) };
  for (const method of ["select", "eq", "not", "order", "maybeSingle"]) builder[method] = () => builder;
  from.mockReturnValue(builder);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("getChargerBySlug", () => {
  it("lleva la etiqueta chargers y, si Supabase responde, se cachea hours", async () => {
    respond({ data: { id: "1" }, error: null });
    await expect(getChargerBySlug("wallbox")).resolves.toEqual({ id: "1" });
    expect(cacheTag).toHaveBeenCalledWith("chargers");
    expect(cacheLife.mock.calls).toEqual([["hours"]]);
  });

  it("T-19a · AC-12: slug inexistente (maybeSingle sin fila) → null cacheado minutes y sin console.error", async () => {
    respond({ data: null, error: null });
    await expect(getChargerBySlug("no-existe")).resolves.toEqual(null);
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
    expect(console.error).not.toHaveBeenCalled();
  });

  it("si Supabase devuelve error: null cacheado solo minutes y se registra", async () => {
    respond({ data: null, error: { code: "42501", message: "fallo" } });
    await expect(getChargerBySlug("wallbox")).resolves.toEqual(null);
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
    expect(console.error).toHaveBeenCalled();
  });

  it("si la petición lanza: null cacheado solo minutes", async () => {
    from.mockImplementation(() => {
      throw new Error("red caída");
    });
    await expect(getChargerBySlug("wallbox")).resolves.toEqual(null);
    expect(cacheLife.mock.calls).toEqual([["minutes"]]);
  });
});

// T-19a · AC-12 y AC-27: la ficha se prerenderiza con todos los slugs; con Cache Components generateStaticParams
// tiene que devolver al menos uno, así que una tabla vacía o un fallo en el build dejan el marcador (página 404).
describe("getChargerStaticParams", () => {
  it("devuelve un parámetro por slug", async () => {
    respond({ data: [{ slug: "a" }, { slug: "b" }], error: null });
    await expect(getChargerStaticParams()).resolves.toEqual([{ slug: "a" }, { slug: "b" }]);
    expect(console.error).not.toHaveBeenCalled();
  });

  it("sin filas: devuelve solo el marcador, sin console.error", async () => {
    respond({ data: [], error: null });
    await expect(getChargerStaticParams()).resolves.toEqual([{ slug: CHARGER_PLACEHOLDER_SLUG }]);
    expect(console.error).not.toHaveBeenCalled();
  });

  it("si Supabase devuelve error: marcador y se registra (el build no se rompe)", async () => {
    respond({ data: null, error: { message: "fallo" } });
    await expect(getChargerStaticParams()).resolves.toEqual([{ slug: CHARGER_PLACEHOLDER_SLUG }]);
    expect(console.error).toHaveBeenCalled();
  });

  it("si la petición lanza: marcador y se registra", async () => {
    from.mockImplementation(() => {
      throw new Error("red caída");
    });
    await expect(getChargerStaticParams()).resolves.toEqual([{ slug: CHARGER_PLACEHOLDER_SLUG }]);
    expect(console.error).toHaveBeenCalled();
  });
});
