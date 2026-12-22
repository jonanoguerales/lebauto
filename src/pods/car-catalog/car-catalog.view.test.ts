import { describe, expect, it } from "vitest";
import { resolveCatalogView } from "./car-catalog.view";

// AC-3: conmutador de vista del catálogo (lista o cuadrícula) sin store de zustand.
describe("resolveCatalogView (AC-3)", () => {
  it("AC-3: en el servidor y al hidratar se pinta la lista, como el HTML inicial", () => {
    expect(resolveCatalogView(null, null)).toBe("list");
    expect(resolveCatalogView({ view: "grid", desktop: true }, null)).toBe("list");
  });

  it("AC-3: sin elección, lista en escritorio y cuadrícula por debajo de 1024 px", () => {
    expect(resolveCatalogView(null, true)).toBe("list");
    expect(resolveCatalogView(null, false)).toBe("grid");
  });

  it("AC-3: la elección del usuario manda mientras no cambia el tramo de ancho", () => {
    expect(resolveCatalogView({ view: "grid", desktop: true }, true)).toBe("grid");
    expect(resolveCatalogView({ view: "list", desktop: false }, false)).toBe("list");
  });

  it("AC-3: al cruzar el breakpoint vuelve a la vista por defecto del nuevo tramo", () => {
    expect(resolveCatalogView({ view: "grid", desktop: true }, false)).toBe("grid");
    expect(resolveCatalogView({ view: "list", desktop: false }, true)).toBe("list");
    expect(resolveCatalogView({ view: "list", desktop: true }, false)).toBe("grid");
  });
});
