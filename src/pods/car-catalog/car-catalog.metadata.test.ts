import { describe, expect, it } from "vitest";
import { buildCatalogMetadata } from "./car-catalog.metadata";

// T-23 · AC-37 (specs/001-lebauto.md).
describe("buildCatalogMetadata (AC-37)", () => {
  const canonical = (params: Record<string, string>) => buildCatalogMetadata(params).alternates?.canonical;

  it.each<Record<string, string>>([
    {},
    { brand: "Tesla" },
    { sort: "price-asc" },
    { fuel: "Diésel", page: "2" },
    { sort: "km-asc", page: "3" },
    { utm_source: "boletin" },
    { page: "1" },
  ])("%j → el catálogo sin filtros", (params) => {
    expect(canonical(params)).toBe("/coches-segunda-mano");
  });

  it("cada página de la paginación apunta a sí misma, con su título y sin parámetros ajenos", () => {
    expect(canonical({ page: "2", utm_source: "boletin" })).toBe("/coches-segunda-mano?page=2");
    expect(buildCatalogMetadata({ page: "2" }).title).toBe("Coches de segunda mano, ocasión y km 0 - Página 2");
  });
});
