import { describe, expect, it } from "vitest";
import { buildCatalogHref, getInitialFilterEntries } from "./car-catalog.url";

// T-07b · AC-4: los filtros viven en la URL (enlace compartible) y se cargan desde ella.
describe("buildCatalogHref", () => {
  it("AC-4: sin filtros, la URL del catálogo sin parámetros", () => {
    expect(buildCatalogHref({})).toBe("/coches-segunda-mano");
    expect(buildCatalogHref({ brand: [] })).toBe("/coches-segunda-mano");
  });

  it("AC-4: listas separadas por comas, en el orden de siempre y con environmental_tag", () => {
    expect(
      buildCatalogHref({
        environmentalTag: ["ECO", "C"],
        fuel: ["Diésel"],
        brand: ["Tesla", "BMW"],
        minPrice: 1000,
        doorTo: 5,
      })
    ).toBe("/coches-segunda-mano?brand=Tesla%2CBMW&minPrice=1000&doorTo=5&fuel=Di%C3%A9sel&environmental_tag=ECO%2CC");
  });
});

describe("getInitialFilterEntries", () => {
  it("AC-4: sin filtros en la URL no se carga nada", () => {
    expect(getInitialFilterEntries({})).toEqual([]);
  });

  it("AC-4: reparte las listas, pasa los rangos tal cual y respeta el orden de carga", () => {
    expect(
      getInitialFilterEntries({
        seatTo: 7,
        bodyType: "SUV,,Berlina",
        minPrice: "5000",
        maxKm: "80000",
        location: "Madrid",
        model: "X1",
        brand: "Tesla,BMW",
      })
    ).toEqual([
      ["brand", "Tesla"],
      ["brand", "BMW"],
      ["model", "X1"],
      ["location", "Madrid"],
      ["maxKm", "80000"],
      ["minPrice", "5000"],
      ["bodyType", "SUV"],
      ["bodyType", "Berlina"],
      ["seatTo", 7],
    ]);
  });

  it("AC-4: ignora valores vacíos, 0 o que no son número", () => {
    expect(getInitialFilterEntries({ brand: "", minKm: "", doorFrom: 0, doorTo: Number.NaN })).toEqual([]);
  });
});
