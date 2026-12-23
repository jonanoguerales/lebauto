import { beforeEach, describe, expect, it, vi } from "vitest";

// T-23 · AC-37 (sitemap) y AC-27 (etiqueta que invalida el dashboard), specs/001-lebauto.md.
const cacheLife = vi.fn();
const cacheTag = vi.fn();
const from = vi.fn();
vi.mock("next/cache", () => ({ cacheLife: (p: string) => cacheLife(p), cacheTag: (t: string) => cacheTag(t) }));
vi.mock("@/core/supabase/public", () => ({ createPublicClient: () => ({ from }) }));

const { getSitemap } = await import("./index");

const updated_at = "2026-11-25T18:47:56.786646+00:00";
const FIXED_PAGES = ["/", "/coches-segunda-mano", "/cargadores", "/renting", "/gestion-de-venta", "/contacto"];

function respond(byTable: Record<string, { data: unknown; error: unknown }>) {
  from.mockImplementation((table: string) => {
    const builder: Record<string, unknown> = { then: (resolve: (r: unknown) => void) => resolve(byTable[table]) };
    for (const method of ["select", "not", "order", "overrideTypes"]) builder[method] = () => builder;
    return builder;
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("getSitemap (AC-37)", () => {
  it("lista las páginas públicas sin fecha y las fichas con la suya", async () => {
    respond({ cars: { data: [{ slug: "tesla", updated_at }], error: null }, chargers: { data: [{ slug: "wallbox", updated_at }], error: null } });
    await expect(getSitemap()).resolves.toEqual([
      ...FIXED_PAGES.map((path) => ({ url: `https://example.com${path}` })),
      { url: "https://example.com/coches-segunda-mano/tesla", lastModified: updated_at },
      { url: "https://example.com/cargadores/wallbox", lastModified: updated_at },
    ]);
    expect(cacheTag.mock.calls).toEqual([["cars"], ["chargers"]]);
    expect(cacheLife.mock.calls).toEqual([["hours"], ["hours"]]);
  });

  it("si Supabase falla quedan las páginas fijas, cacheadas solo minutes", async () => {
    respond({ cars: { data: null, error: { message: "fallo" } }, chargers: { data: [], error: null } });
    expect((await getSitemap()).map(({ url }) => new URL(url).pathname)).toEqual(FIXED_PAGES);
    expect(cacheLife.mock.calls).toEqual([["minutes"], ["hours"]]);
    expect(console.error).toHaveBeenCalled();
  });
});
