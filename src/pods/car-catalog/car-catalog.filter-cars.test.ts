import { describe, expect, it } from "vitest";
import type { CatalogCar, FiltersData } from "./car-catalog.vm";
import { filterCars } from "./car-catalog.filter-cars";
import { sortCars } from "./car-catalog.sort";

// T-07c · AC-4: filtrado del catálogo en render (antes `applyFilters` del store), caso por caso.
const car = (id: string, overrides: Partial<CatalogCar> = {}): CatalogCar => ({
  id,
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
  car("1", { location: "Madrid", power: 300, drivetrain: "4x4" }),
  car("2", { brand: "BMW", model: "X1", color: "Negro", price: 20000, year: 2018, mileage: 90000, fuel: "Diésel" }),
  car("3", { model: "Model Y", bodyType: "SUV", location: "Valencia", power: 500, engineDisplacement: 2000 }),
  car("4", { brand: "Audi", model: "A7", transmission: "Manual", environmentalTag: "C", doors: 2, seats: 2 }),
  car("5", { brand: "BMW", model: "i4", power: 150, engineDisplacement: 1500, drivetrain: "Trasera" }),
];

const ids = (filters: FiltersData) => filterCars(cars, filters).map((c) => c.id);

describe("filterCars", () => {
  it("AC-4: sin filtros devuelve todos, en el mismo orden", () => {
    expect(ids({})).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("AC-4: cada filtro de lista", () => {
    expect(ids({ bodyType: ["SUV"] })).toEqual(["3"]);
    expect(ids({ fuel: ["Diésel"] })).toEqual(["2"]);
    expect(ids({ location: ["Madrid"] })).toEqual(["1"]);
    expect(ids({ color: ["Negro"] })).toEqual(["2"]);
    expect(ids({ transmission: ["Manual"] })).toEqual(["4"]);
    expect(ids({ environmentalTag: ["C"] })).toEqual(["4"]);
    expect(ids({ drivetrain: ["Trasera"] })).toEqual(["5"]);
  });

  it("AC-4: varios valores de un filtro se combinan con O", () => {
    expect(ids({ location: ["Madrid", "Valencia"] })).toEqual(["1", "3"]);
    expect(ids({ fuel: ["Diésel", "Eléctrico"] })).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("AC-4: filtros distintos se combinan con Y", () => {
    expect(ids({ brand: ["Tesla"], location: ["Madrid", "Valencia"], bodyType: ["SUV"] })).toEqual(["3"]);
    expect(ids({ color: ["Blanco"], maxPrice: 25000 })).toEqual([]);
  });

  it("AC-4: marca y modelo se suman (O): primero los de la marca y luego los del modelo", () => {
    expect(ids({ brand: ["BMW"] })).toEqual(["2", "5"]);
    expect(ids({ model: ["Model Y"] })).toEqual(["3"]);
    expect(ids({ brand: ["BMW"], model: ["Model Y", "X1"] })).toEqual(["2", "5", "3"]);
  });

  it("AC-4: sin ubicación ni tracción el coche no pasa esos filtros", () => {
    expect(ids({ location: ["Madrid", "Valencia", "Sevilla"] })).toEqual(["1", "3"]);
    expect(ids({ drivetrain: ["4x4", "Trasera"] })).toEqual(["1", "5"]);
  });

  it("AC-4: rangos de precio, año, km, puertas y plazas con límites incluidos", () => {
    expect(ids({ minPrice: 30000 })).toEqual(["1", "3", "4", "5"]);
    expect(ids({ maxPrice: 20000 })).toEqual(["2"]);
    expect(ids({ minYear: 2019, maxYear: 2022 })).toEqual(["1", "3", "4", "5"]);
    expect(ids({ minKm: 10001 })).toEqual(["2"]);
    expect(ids({ maxKm: 10000 })).toEqual(["1", "3", "4", "5"]);
    expect(ids({ doorFrom: 3 })).toEqual(["1", "2", "3", "5"]);
    expect(ids({ doorTo: 2, seatFrom: 2, seatTo: 2 })).toEqual(["4"]);
    expect(ids({ minPrice: 0 })).toEqual(["1", "2", "3", "4", "5"]);
  });

  // Regresión: `car.power ?? 0 >= min` se evaluaba como `car.power ?? (0 >= min)` y dejaba pasar todo
  // coche con potencia (o cilindrada) conocida, fuera cual fuera el mínimo o el máximo.
  it("AC-4: potencia mínima y máxima filtran de verdad (bug de precedencia de ??)", () => {
    expect(ids({ minPower: 300 })).toEqual(["1", "3"]);
    expect(ids({ maxPower: 300 })).toEqual(["1", "2", "4", "5"]);
    expect(ids({ minPower: 200, maxPower: 400 })).toEqual(["1"]);
  });

  it("AC-4: cilindrada mínima y máxima filtran de verdad; sin dato cuenta como 0", () => {
    expect(ids({ minEngineDisplacement: 1600 })).toEqual(["3"]);
    expect(ids({ maxEngineDisplacement: 1600 })).toEqual(["1", "2", "4", "5"]);
  });

  it("AC-4 + AC-5: se filtra y después se ordena", () => {
    const result = sortCars(filterCars(cars, { brand: ["BMW", "Tesla"], maxKm: 90000 }), "km-asc");
    expect(result.map((c) => c.id)).toEqual(["1", "3", "5", "2"]);
  });
});

// T-07d · AC-34: filtro por estado del vehículo (`condition`), lista con O dentro y Y con el resto.
describe("filterCars por estado", () => {
  const stock = [
    car("1", { condition: "KM0" }),
    car("2", { condition: "Ocasión", fuel: "Diésel" }),
    car("3", { condition: "Seminuevo" }),
    car("4", { condition: "Ocasión" }),
    car("5", { condition: "Reservado", fuel: "Diésel" }),
  ];
  const byCondition = (filters: FiltersData) => filterCars(stock, filters).map((c) => c.id);

  it("AC-34: un estado deja solo los coches con ese estado", () => {
    expect(byCondition({ condition: ["KM0"] })).toEqual(["1"]);
    expect(byCondition({ condition: ["Ocasión"] })).toEqual(["2", "4"]);
  });

  it("AC-34: varios estados se combinan con O", () => {
    expect(byCondition({ condition: ["KM0", "Ocasión"] })).toEqual(["1", "2", "4"]);
  });

  it("AC-34: con otro filtro se combina con Y", () => {
    expect(byCondition({ condition: ["Ocasión"], fuel: ["Diésel"] })).toEqual(["2"]);
    expect(byCondition({ condition: ["KM0", "Seminuevo"], fuel: ["Diésel"] })).toEqual([]);
  });

  it("AC-34: sin `condition` (o vacío) no filtra por estado", () => {
    expect(byCondition({})).toEqual(["1", "2", "3", "4", "5"]);
    expect(byCondition({ condition: [] })).toEqual(["1", "2", "3", "4", "5"]);
  });
});
