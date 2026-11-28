import { describe, expect, it } from "vitest";
import type { CatalogCar } from "./car-catalog.vm";
import { parseSort, sortCars } from "./car-catalog.sort";

// T-07b · AC-5: orden del listado del catálogo.
const car = (id: string, price: number, mileage: number) => ({ id, price, mileage }) as CatalogCar;
const cars = [car("a", 20000, 50000), car("b", 10000, 90000), car("c", 30000, 1000)];
const ids = (list: CatalogCar[]) => list.map((c) => c.id);

describe("sortCars", () => {
  it("AC-5: más recientes conserva el orden recibido y no cambia la lista original", () => {
    expect(ids(sortCars(cars, "recent"))).toEqual(["a", "b", "c"]);
    expect(sortCars(cars, "recent")).not.toBe(cars);
  });

  it("AC-5: precio ascendente, descendente y menos kilómetros", () => {
    expect(ids(sortCars(cars, "price-asc"))).toEqual(["b", "a", "c"]);
    expect(ids(sortCars(cars, "price-desc"))).toEqual(["c", "a", "b"]);
    expect(ids(sortCars(cars, "km-asc"))).toEqual(["c", "a", "b"]);
    expect(ids(cars)).toEqual(["a", "b", "c"]);
  });
});

describe("parseSort", () => {
  it("AC-5: un valor desconocido o ausente es «más recientes»", () => {
    expect(parseSort("km-asc")).toBe("km-asc");
    expect(parseSort(null)).toBe("recent");
    expect(parseSort("precio")).toBe("recent");
  });
});
