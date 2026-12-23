import { describe, expect, it } from "vitest";
import type { CatalogCar } from "./car-catalog.vm";
import {
  filterBrandsBySearch,
  getActiveFilters,
  getAllModelsState,
  getBrandModels,
  getFilterRemovals,
  getUniqueColors,
  getUniqueConditions,
  getUniqueLocations,
  countActiveFilters,
  withFilter,
  withoutFilter,
} from "./car-catalog.filters";

// T-07b · AC-4: opciones de los filtros, etiquetas de «Tu búsqueda» y qué se quita al eliminar una etiqueta.
const car = (overrides: Partial<CatalogCar>): CatalogCar => ({
  id: "x",
  brand: "Tesla",
  model: "Model 3",
  condition: "Seminuevo",
  price: 30000,
  images: [],
  year: 2022,
  mileage: 10000,
  fuel: "Eléctrico",
  bodyType: "Berlina",
  transmission: "Automático",
  environmentalTag: "CERO",
  color: "Blanco",
  doors: 4,
  seats: 5,
  ...overrides,
});

const cars = [
  car({ id: "1", brand: "Tesla", model: "Model 3", location: "Madrid" }),
  car({ id: "2", brand: "BMW", model: "X1", color: "Negro" }),
  car({ id: "3", brand: "Tesla", model: "Model Y", location: "Valencia" }),
  car({ id: "4", brand: "BMW", model: "X1", location: "Madrid" }),
];
const { brands, modelsByBrand } = getBrandModels(cars);

describe("opciones de los filtros", () => {
  it("AC-4: marcas en orden de aparición y modelos de cada marca sin repetir", () => {
    expect(brands).toEqual(["Tesla", "BMW"]);
    expect(modelsByBrand).toEqual({ Tesla: ["Model 3", "Model Y"], BMW: ["X1"] });
  });

  it("AC-4: el buscador encuentra por marca o por modelo, sin distinguir mayúsculas", () => {
    expect(filterBrandsBySearch(brands, modelsByBrand, "")).toEqual(["Tesla", "BMW"]);
    expect(filterBrandsBySearch(brands, modelsByBrand, "bm")).toEqual(["BMW"]);
    expect(filterBrandsBySearch(brands, modelsByBrand, "model y")).toEqual(["Tesla"]);
    expect(filterBrandsBySearch(brands, modelsByBrand, "zzz")).toEqual([]);
  });

  it("AC-4: «Todos los modelos» solo en las marcas elegidas sin un modelo concreto", () => {
    expect(getAllModelsState({ brand: ["Tesla", "BMW"], model: ["X1"] }, modelsByBrand)).toEqual({
      Tesla: true,
      BMW: false,
    });
  });

  it("AC-4: colores y ubicaciones únicos (los coches sin ubicación no cuentan)", () => {
    expect(getUniqueColors(cars)).toEqual(["Blanco", "Negro"]);
    expect(getUniqueLocations(cars)).toEqual(["Madrid", "Valencia"]);
  });
});

describe("getActiveFilters", () => {
  it("AC-4: sin filtros no hay etiquetas", () => {
    expect(getActiveFilters({}, modelsByBrand, 2026)).toEqual([]);
  });

  it("AC-4: una marca con modelo elegido solo muestra el modelo", () => {
    expect(getActiveFilters({ brand: ["Tesla", "BMW"], model: ["X1"] }, modelsByBrand, 2026)).toEqual([
      { type: "model", value: "X1" },
      { type: "brand", value: "Tesla" },
    ]);
  });

  it("AC-4: rangos con sus valores por defecto y textos", () => {
    expect(
      getActiveFilters(
        { maxPrice: 20000, minYear: 2015, minKm: 1000, doorTo: 3, seatFrom: 4, maxPower: 200, minEngineDisplacement: 1600 },
        modelsByBrand,
        2026
      ).map((f) => f.value)
    ).toEqual([
      "Precio: 0\u00a0€ - 20.000\u00a0€",
      "Año: 2015 - 2026",
      "Km: 1000 - 500.000",
      "Puertas: 2 - 3",
      "Plazas: 4 - 5",
      "Potencia: 0 - 200",
      "Capacidad: 1600 - 10.000",
    ]);
  });

  it("AC-4: listas en el orden de los filtros", () => {
    expect(
      getActiveFilters(
        {
          drivetrain: ["4x4"],
          environmentalTag: ["ECO"],
          transmission: ["Manual"],
          bodyType: ["SUV"],
          location: ["Madrid"],
          fuel: ["Diésel"],
          color: ["Rojo"],
        },
        modelsByBrand,
        2026
      ).map((f) => f.type)
    ).toEqual(["color", "fuel", "location", "bodyType", "transmission", "environmentalTag", "drivetrain"]);
  });
});

describe("getFilterRemovals", () => {
  it("AC-4: quitar una marca quita también sus modelos elegidos", () => {
    expect(
      getFilterRemovals("brand", "Tesla", { brand: ["Tesla"], model: ["Model Y", "X1"] }, brands, modelsByBrand)
    ).toEqual([
      { key: "brand", value: "Tesla" },
      { key: "model", value: "Model Y" },
    ]);
  });

  it("AC-4: quitar un modelo calcula sobre los filtros de antes, así que no quita la marca", () => {
    expect(
      getFilterRemovals("model", "X1", { brand: ["BMW"], model: ["X1"] }, brands, modelsByBrand)
    ).toEqual([{ key: "model", value: "X1" }]);
  });

  it("AC-4: listas quitan su valor y rangos sus dos extremos", () => {
    expect(getFilterRemovals("environmentalTag", "ECO", {}, brands, modelsByBrand)).toEqual([
      { key: "environmentalTag", value: "ECO" },
    ]);
    expect(getFilterRemovals("doors", "Puertas: 2 - 3", {}, brands, modelsByBrand)).toEqual([
      { key: "doorFrom" },
      { key: "doorTo" },
    ]);
    expect(getFilterRemovals("engineDisplacement", "x", {}, brands, modelsByBrand)).toEqual([
      { key: "minEngineDisplacement" },
      { key: "maxEngineDisplacement" },
    ]);
    expect(getFilterRemovals("unknown", "x", {}, brands, modelsByBrand)).toEqual([]);
  });
});

// T-07c · AC-4: cómo cambian los filtros de la URL al poner o quitar uno (antes, setFilter/removeFilter del store).
describe("withFilter / withoutFilter", () => {
  it("AC-4: añade valores a una lista sin repetirlos ni mutar el original", () => {
    const base = { color: ["Blanco"] };
    expect(withFilter(base, "color", "Negro")).toEqual({ color: ["Blanco", "Negro"] });
    expect(withFilter(base, "color", "Blanco")).toBe(base);
    expect(withFilter({}, "brand", "Tesla")).toEqual({ brand: ["Tesla"] });
    expect(base).toEqual({ color: ["Blanco"] });
  });

  it("AC-4: los números se fijan (también 0) y sustituyen al anterior", () => {
    expect(withFilter({ minPrice: 1000 }, "minPrice", 5000)).toEqual({ minPrice: 5000 });
    expect(withFilter({}, "minPrice", 0)).toEqual({ minPrice: 0 });
  });

  it("AC-4: quita un valor, la clave si la lista queda vacía o la clave entera sin valor", () => {
    expect(withoutFilter({ color: ["Blanco", "Negro"] }, "color", "Blanco")).toEqual({ color: ["Negro"] });
    expect(withoutFilter({ color: ["Blanco"], fuel: ["Diésel"] }, "color", "Blanco")).toEqual({ fuel: ["Diésel"] });
    expect(withoutFilter({ color: ["Blanco"] }, "color")).toEqual({});
    expect(withoutFilter({ minPower: 100, maxPower: 300 }, "minPower", "x")).toEqual({ maxPower: 300 });
  });
});

describe("countActiveFilters", () => {
  it("AC-4: cuenta cada valor de lista y cada número (insignia del botón de filtros)", () => {
    expect(countActiveFilters({})).toBe(0);
    expect(countActiveFilters({ brand: ["Tesla", "BMW"], minPrice: 0, doorTo: 4 })).toBe(4);
  });
});

// T-07d · AC-34: opciones, etiqueta de «Tu búsqueda», quitarla y contador del filtro por estado.
describe("filtro por estado", () => {
  it("AC-34: ofrece solo estados con coches disponibles (sin Reservado ni Vendido), en orden fijo", () => {
    const stock = ["Ocasión", "Reservado", "KM0", "Seminuevo", "Ocasión", "Vendido"].map((condition, i) =>
      car({ id: String(i), condition })
    );
    expect(getUniqueConditions(stock)).toEqual(["KM0", "Seminuevo", "Ocasión"]);
    expect(getUniqueConditions([car({ condition: "Demo" }), car({ condition: "Ocasión" })])).toEqual(["Ocasión", "Demo"]);
  });

  it("AC-34: la etiqueta de «Tu búsqueda» va tras marca y modelo, y al quitarla se borra ese estado", () => {
    expect(getActiveFilters({ condition: ["KM0"], color: ["Rojo"], brand: ["BMW"] }, modelsByBrand, 2026)).toEqual([
      { type: "brand", value: "BMW" },
      { type: "condition", value: "KM0" },
      { type: "color", value: "Rojo" },
    ]);
    expect(getFilterRemovals("condition", "KM0", {}, brands, modelsByBrand)).toEqual([{ key: "condition", value: "KM0" }]);
  });

  it("AC-34: poner, quitar y contar estados", () => {
    expect(withFilter({ condition: ["KM0"] }, "condition", "Ocasión")).toEqual({ condition: ["KM0", "Ocasión"] });
    expect(withoutFilter({ condition: ["KM0"] }, "condition", "KM0")).toEqual({});
    expect(countActiveFilters({ condition: ["KM0", "Ocasión"], fuel: ["Diésel"] })).toBe(3);
  });
});
