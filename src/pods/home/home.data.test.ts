import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { brands, categories, heroLinks, locations, organizationJsonLd, subsidies, testimonials } from "./home.data";

// T-10b · AC-1 / AC-2 (specs/001-lebauto.md): la portada muestra marcas, testimonios y ubicaciones, y desde el
// hero se navega al catálogo, a vender y a renting. No hay lógica pura; se comprueba la integridad del contenido.
describe("home.data (AC-1, AC-2)", () => {
  it("AC-2: el hero enlaza con el catálogo, vender tu coche y renting", () => {
    expect(heroLinks.map((link) => link.href)).toEqual(["/coches-segunda-mano", "/gestion-de-venta", "/renting"]);
  });

  it("AC-1: 12 marcas con nombre único y logo existente en public/", () => {
    expect(brands).toHaveLength(12);
    expect(new Set(brands.map((brand) => brand.name)).size).toBe(brands.length);
    for (const brand of brands) {
      expect(existsSync(join(process.cwd(), "public", brand.logo))).toBe(true);
    }
  });

  it("AC-1: 3 testimonios con valoración de 0 a 5 y 5 ubicaciones con id único", () => {
    expect(testimonials).toHaveLength(3);
    for (const testimonial of testimonials) {
      expect(testimonial.rating).toBeGreaterThanOrEqual(0);
      expect(testimonial.rating).toBeLessThanOrEqual(5);
    }
    expect(locations).toHaveLength(5);
    expect(new Set(locations.map((location) => location.id)).size).toBe(locations.length);
  });

  it("AC-1: el JSON-LD describe la organización Lebauto", () => {
    expect(organizationJsonLd["@type"]).toBe("Organization");
    expect(organizationJsonLd.name).toBe("Lebauto");
  });

  it("AC-1, AC-33: cada categoría enlaza a una ruta existente con filtros que entiende el catálogo", () => {
    expect(categories.map((category) => category.href)).toEqual([
      "/coches-segunda-mano?fuel=El%C3%A9ctrico",
      "/coches-segunda-mano",
      "/cargadores",
    ]);
    const electric = new URL(categories[0].href, "https://lebauto.test");
    expect(electric.searchParams.get("fuel")).toBe("Eléctrico");
    expect(new Set(categories.map((category) => category.name)).size).toBe(categories.length);
  });

  it("AC-1: cada categoría tiene un dibujo existente en public/ con su tamaño real", () => {
    for (const { image } of categories) {
      expect(existsSync(join(process.cwd(), "public", image.src))).toBe(true);
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
    }
  });

  it("AC-1: 3 ayudas con título único y descripción", () => {
    expect(subsidies.map((subsidy) => subsidy.title)).toEqual([
      "Plan MOVES III",
      "Ayudas locales",
      "Deducciones fiscales",
    ]);
    for (const subsidy of subsidies) expect(subsidy.description.length).toBeGreaterThan(0);
  });
});
