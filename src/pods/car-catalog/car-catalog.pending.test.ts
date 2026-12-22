import { describe, expect, it } from "vitest";
import { canonicalCatalogSearch, catalogLinkTarget, type LinkClick } from "./car-catalog.pending";

const CURRENT = "https://lebauto.test/coches-segunda-mano?brand=Audi&page=2";
const click: LinkClick = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
const link = (href: string, target = "", download = false) => ({ href, target, download });

// AC-6 y AC-8: al paginar con los enlaces del listado se reconoce la navegación para mostrar el skeleton.
describe("canonicalCatalogSearch (AC-6)", () => {
  it("AC-6: dos búsquedas iguales con parámetros en otro orden o con la página 1 explícita son la misma URL", () => {
    expect(canonicalCatalogSearch(new URLSearchParams("page=2&brand=Audi"))).toBe(
      canonicalCatalogSearch(new URLSearchParams("brand=Audi&page=2"))
    );
    expect(canonicalCatalogSearch(new URLSearchParams("page=1"))).toBe("/coches-segunda-mano");
  });
});

describe("catalogLinkTarget (AC-6, AC-8)", () => {
  it("AC-6: un clic normal en otra página del catálogo devuelve su URL canónica (sin el #resultados)", () => {
    expect(catalogLinkTarget(click, link("https://lebauto.test/coches-segunda-mano?brand=Audi&page=3#resultados"), CURRENT)).toBe(
      "/coches-segunda-mano?brand=Audi&page=3"
    );
  });

  it("AC-7: «Limpiar filtros» o «Ir a la primera página» también son navegaciones del listado", () => {
    expect(catalogLinkTarget(click, link("/coches-segunda-mano"), CURRENT)).toBe("/coches-segunda-mano");
  });

  it("AC-8: la página que ya se ve no muestra skeleton", () => {
    expect(catalogLinkTarget(click, link("/coches-segunda-mano?page=2&brand=Audi#resultados"), CURRENT)).toBeNull();
  });

  it("AC-8: la ficha de un coche u otro origen no son recargas del listado", () => {
    expect(catalogLinkTarget(click, link("/coches-segunda-mano/audi-a7-123"), CURRENT)).toBeNull();
    expect(catalogLinkTarget(click, link("https://otro.test/coches-segunda-mano?page=3"), CURRENT)).toBeNull();
  });

  it("AC-8: clics que el navegador abre por su cuenta (modificadores, botón central, otra pestaña, descarga) se ignoran", () => {
    const next = link("/coches-segunda-mano?brand=Audi&page=3");
    expect(catalogLinkTarget({ ...click, metaKey: true }, next, CURRENT)).toBeNull();
    expect(catalogLinkTarget({ ...click, ctrlKey: true }, next, CURRENT)).toBeNull();
    expect(catalogLinkTarget({ ...click, shiftKey: true }, next, CURRENT)).toBeNull();
    expect(catalogLinkTarget({ ...click, altKey: true }, next, CURRENT)).toBeNull();
    expect(catalogLinkTarget({ ...click, button: 1 }, next, CURRENT)).toBeNull();
    expect(catalogLinkTarget({ ...click, defaultPrevented: true }, next, CURRENT)).toBeNull();
    expect(catalogLinkTarget(click, link(next.href, "_blank"), CURRENT)).toBeNull();
    expect(catalogLinkTarget(click, link(next.href, "", true), CURRENT)).toBeNull();
    expect(catalogLinkTarget(click, link(next.href, "_self"), CURRENT)).toBe("/coches-segunda-mano?brand=Audi&page=3");
  });
});
