import { describe, expect, it } from "vitest";
import { applyVehicleChange, patchVehicle, removeVehicle, replaceVehicle } from "./dashboard-vehicles.list";
import type { Car } from "./dashboard-vehicles.vm";

// T-12d · AC-24 (specs/001-lebauto.md): tras editar, gestionar imágenes/características o borrar un vehículo,
// la tabla muestra el cambio sin recargar la lista.
const car = (id: string, overrides: Partial<Car> = {}): Car => ({
  id, brand: "Seat", model: "Ibiza", condition: "Nuevo", price: 1, year: 2020, mileage: 0, bodyType: "", fuel: "",
  transmission: "", environmentalTag: "", color: "", doors: 5, seats: 5, images: [], ...overrides,
});
const vehicles = [car("1"), car("2"), car("3")];

describe("lista de vehículos del dashboard (AC-24)", () => {
  it("replaceVehicle sustituye solo el vehículo con ese id", () => {
    const updated = car("2", { model: "León" });
    const result = replaceVehicle(vehicles, "2", updated);
    expect(result.map((v) => v.model)).toEqual(["Ibiza", "León", "Ibiza"]);
    expect(result[1]).toBe(updated);
    expect(vehicles[1].model).toBe("Ibiza");
  });

  it("patchVehicle cambia solo los campos indicados", () => {
    const result = patchVehicle(vehicles, "3", { images: ["a.jpg"], features: ["f1"] });
    expect(result[2]).toEqual({ ...vehicles[2], images: ["a.jpg"], features: ["f1"] });
    expect(result[0]).toBe(vehicles[0]);
    expect(vehicles[2].images).toEqual([]);
  });

  it("removeVehicle quita el vehículo borrado", () => {
    expect(removeVehicle(vehicles, "1").map((v) => v.id)).toEqual(["2", "3"]);
    expect(removeVehicle(vehicles, "x")).toEqual(vehicles);
  });

  it("applyVehicleChange añade, sustituye o quita según el cambio (T-15c1b, estado optimista)", () => {
    expect(applyVehicleChange(vehicles, { type: "create", vehicle: car("4") }).map((v) => v.id)).toEqual(["1", "2", "3", "4"]);
    expect(applyVehicleChange(vehicles, { type: "update", vehicle: car("2", { model: "León" }) })[1].model).toBe("León");
    expect(applyVehicleChange(vehicles, { type: "delete", id: "3" }).map((v) => v.id)).toEqual(["1", "2"]);
  });
});
