import { describe, expect, it } from "vitest";
import { parseCatalogSearchParams } from "./car-catalog.search-params";

// T-07a · AC-4: los searchParams de la URL se convierten en el objeto de filtros del catálogo.
describe("parseCatalogSearchParams", () => {
  it("AC-4: sin parámetros no hay filtros", () => {
    expect(parseCatalogSearchParams({})).toEqual({});
  });

  it("AC-4: conserva el texto de marcas, carrocería y rangos tal cual llega", () => {
    expect(
      parseCatalogSearchParams({ brand: "Tesla,BMW", bodyType: "SUV", minPrice: "10000", maxKm: "50000" })
    ).toEqual({ brand: "Tesla,BMW", bodyType: "SUV", minPrice: "10000", maxKm: "50000" });
  });

  it("AC-4: puertas y plazas pasan a número", () => {
    expect(parseCatalogSearchParams({ doorFrom: "3", doorTo: "5", seatFrom: "2", seatTo: "7" })).toEqual({
      doorFrom: 3,
      doorTo: 5,
      seatFrom: 2,
      seatTo: 7,
    });
  });

  it("AC-4: ignora parámetros repetidos y desconocidos", () => {
    expect(parseCatalogSearchParams({ brand: ["Tesla", "BMW"], foo: "bar", fuel: "Eléctrico" })).toEqual({
      fuel: "Eléctrico",
    });
  });
});
