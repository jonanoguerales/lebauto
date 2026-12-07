import { describe, expect, it } from "vitest";
import { conditionBadgeVariant, filterAndSortVehicles } from "./dashboard-vehicles.table";
import type { Car, VehicleSort } from "./dashboard-vehicles.vm";

// T-12d · AC-24 (specs/001-lebauto.md): listar vehículos en /dashboard/vehiculos (búsqueda, orden y estado).
const car = (overrides: Partial<Car>): Car => ({
  id: "0", brand: "", model: "", condition: "", price: 0, year: 0, mileage: 0, bodyType: "", fuel: "",
  transmission: "", environmentalTag: "", color: "", doors: 5, seats: 5, images: [], ...overrides,
});
const vehicles: Car[] = [
  car({ id: "1", brand: "Seat", model: "Ibiza", year: 2020, price: 12000, condition: "Seminuevo", location: "Madrid" }),
  car({ id: "2", brand: "audi", model: "A3", year: 2018, price: 18000, condition: "Nuevo" }),
  car({ id: "3", brand: "BMW", model: "X1", year: 2022, price: 9000, condition: "Vendido", location: "Sevilla" }),
];
const none: VehicleSort = { field: null, direction: "asc" };
const ids = (list: Car[]) => list.map((v) => v.id);

describe("filterAndSortVehicles (AC-24)", () => {
  it("sin búsqueda ni orden devuelve la lista en su orden original", () => {
    expect(filterAndSortVehicles(vehicles, "", none)).toEqual(vehicles);
  });

  it("busca sin distinguir mayúsculas en marca, modelo, año, estado y ubicación", () => {
    expect(ids(filterAndSortVehicles(vehicles, "SEAT", none))).toEqual(["1"]);
    expect(ids(filterAndSortVehicles(vehicles, "a3", none))).toEqual(["2"]);
    expect(ids(filterAndSortVehicles(vehicles, "2022", none))).toEqual(["3"]);
    expect(ids(filterAndSortVehicles(vehicles, "nuevo", none))).toEqual(["1", "2"]);
    expect(ids(filterAndSortVehicles(vehicles, "sevilla", none))).toEqual(["3"]);
  });

  it("no busca en otros campos (variante, color…)", () => {
    expect(filterAndSortVehicles([car({ id: "9", brand: "Kia", color: "Rojo" })], "rojo", none)).toEqual([]);
  });

  it("un coche sin marca, modelo, año, estado ni ubicación no aparece (como antes del refactor)", () => {
    expect(filterAndSortVehicles([car({ id: "9" })], "", none)).toEqual([]);
  });

  it("ordena el texto con el collator y los números como números", () => {
    expect(ids(filterAndSortVehicles(vehicles, "", { field: "brand", direction: "asc" }))).toEqual(["2", "3", "1"]);
    expect(ids(filterAndSortVehicles(vehicles, "", { field: "price", direction: "asc" }))).toEqual(["3", "1", "2"]);
    expect(ids(filterAndSortVehicles(vehicles, "", { field: "year", direction: "desc" }))).toEqual(["3", "1", "2"]);
  });

  it("no muta la lista de entrada", () => {
    const input = [...vehicles];
    filterAndSortVehicles(input, "", { field: "price", direction: "desc" });
    expect(input).toEqual(vehicles);
  });
});

describe("conditionBadgeVariant (AC-24)", () => {
  it("«Nuevo» destaca, «Vendido» en rojo y el resto en gris", () => {
    expect(conditionBadgeVariant("Nuevo")).toBe("default");
    expect(conditionBadgeVariant("Vendido")).toBe("destructive");
    expect(conditionBadgeVariant("Seminuevo")).toBe("secondary");
    expect(conditionBadgeVariant(undefined)).toBe("secondary");
  });
});
