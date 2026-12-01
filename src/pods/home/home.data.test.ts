import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { brands, categories, heroLinks, locations, organizationJsonLd, subsidies, testimonials } from "./home.data";

// T-10b · AC-1 / AC-2 (specs/001-lebauto.md): la portada muestra marcas, testimonios y ubicaciones, y desde el
// hero se navega al catálogo, a vender y a renting. No hay lógica pura; se comprueba la integridad del contenido.
describe("home.data (AC-1, AC-2, AC-34, AC-35)", () => {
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

  it("AC-1, AC-33, AC-34: cada categoría enlaza a una ruta existente con filtros que entiende el catálogo", () => {
    expect(categories.map((category) => category.name)).toEqual(["Eléctricos", "Km0", "Ocasión", "Cargadores"]);
    expect(categories.map((category) => category.href)).toEqual([
      "/coches-segunda-mano?fuel=El%C3%A9ctrico",
      "/coches-segunda-mano?condition=KM0",
      "/coches-segunda-mano?condition=Ocasi%C3%B3n",
      "/cargadores",
    ]);
    const params = (index: number) => new URL(categories[index].href, "https://lebauto.test").searchParams;
    expect(params(0).get("fuel")).toBe("Eléctrico");
    expect(new Set(categories.map((category) => category.name)).size).toBe(categories.length);
  });

  it("AC-34: Km0 y Ocasión filtran el catálogo por su estado exacto", () => {
    const conditionOf = (name: string) => {
      const href = categories.find((category) => category.name === name)?.href ?? "";
      const [path, query = ""] = href.split("?");
      expect(path).toBe("/coches-segunda-mano");
      return [...new URLSearchParams(query).entries()];
    };
    expect(conditionOf("Km0")).toEqual([["condition", "KM0"]]);
    expect(conditionOf("Ocasión")).toEqual([["condition", "Ocasión"]]);
  });

  it("AC-1: cada categoría tiene un dibujo existente en public/ con su tamaño real", () => {
    for (const { image } of categories) {
      expect(existsSync(join(process.cwd(), "public", image.src))).toBe(true);
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
    }
  });

  it("AC-1, AC-35: 3 ayudas con título único y descripción", () => {
    expect(subsidies.map((subsidy) => subsidy.title)).toEqual([
      "Ayudas estatales a la compra",
      "Ventajas fiscales",
      "Ayudas locales",
    ]);
    for (const subsidy of subsidies) expect(subsidy.description.length).toBeGreaterThan(0);
  });

  it("AC-35: las ayudas no publican importes, porcentajes ni programas con edición", () => {
    const amountOrPercent = /\d[\d.,\s]*(€|%|euros?\b)|(€|%)\s*\d/i;
    for (const { title, description } of subsidies) {
      for (const text of [title, description]) {
        expect(text).not.toMatch(amountOrPercent);
        expect(text).not.toMatch(/\bMOVES\b/i);
        expect(text).not.toMatch(/\d/);
      }
    }
  });
});
