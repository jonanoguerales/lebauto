import { describe, expect, it } from "vitest";
import { isActivePath, NAV_ITEMS } from "./nav-items";

// T-20b · AC-30 (specs/001-lebauto.md): los enlaces del navbar y del menú móvil llevan a las mismas rutas y
// marcan la página actual.
describe("NAV_ITEMS (AC-30)", () => {
  it("conserva los enlaces y su orden", () => {
    expect(NAV_ITEMS.map((item) => item.href)).toEqual([
      "/",
      "/coches-segunda-mano",
      "/cargadores",
      "/gestion-de-venta",
      "/renting",
      "/contacto",
    ]);
  });
});

describe("isActivePath (AC-30)", () => {
  it("marca la ruta exacta", () => {
    expect(isActivePath("/renting", "/renting", "exact")).toBe(true);
    expect(isActivePath("/", "/", "exact")).toBe(true);
  });

  it("con `exact` no marca las subrutas", () => {
    expect(isActivePath("/renting/algo", "/renting", "exact")).toBe(false);
  });

  it("con `prefix` marca las subrutas (fichas del catálogo)", () => {
    expect(isActivePath("/coches-segunda-mano/audi-a7-f981b658", "/coches-segunda-mano", "prefix")).toBe(true);
  });

  it("con `prefix` no marca rutas que solo empiezan por el mismo texto", () => {
    expect(isActivePath("/cargadores-rapidos", "/cargadores", "prefix")).toBe(false);
  });

  it("Inicio solo se marca en la portada", () => {
    expect(isActivePath("/renting", "/", "prefix")).toBe(false);
  });
});
