import { describe, expect, it } from "vitest";
import type { DashboardCarRow } from "./api/dashboard-vehicles.api-model";
import { mapDashboardCarRow } from "./dashboard-vehicles.mappers";

// T-15c1a · AC-24 (listado del dashboard), specs/001-lebauto.md: la fila con relaciones embebidas (D-17) da el
// mismo `Car` que el antiguo fetchCars (mapCarFromDB).
const row: DashboardCarRow = {
  id: "c1", brand: "Seat", model: "Ibiza", variant: null, condition: "Seminuevo", price: 12000, location: null,
  year: 2020, mileage: 30000, body_type: "", fuel: "Gasolina", transmission: "Manual", environmental_tag: "C",
  drivetrain: null, power: 95, engine_displacement: null, color: "Rojo", doors: 5, seats: 5, electric_range: null,
  battery_capacity: null, charging_time: null, fast_charge: false, charging_port: null, iva_deductible: false,
  monthly_price: null, finance_price: 11000, description: null, slug: "seat-ibiza-c1",
  car_images: [{ image_url: "a.webp" }, { image_url: "b.webp" }],
  car_features: [{ feature_id: "f1" }],
};

describe("mapDashboardCarRow (AC-24)", () => {
  it("pasa a camelCase, los null a undefined y las relaciones a listas", () => {
    expect(mapDashboardCarRow(row)).toMatchObject({
      id: "c1", bodyType: "", environmentalTag: "C", variant: undefined, location: undefined, power: 95,
      engineDisplacement: undefined, financePrice: 11000, monthlyPrice: undefined, slug: "seat-ibiza-c1",
      images: ["a.webp", "b.webp"], features: ["f1"],
    });
  });

  it("sin imágenes ni características da listas vacías", () => {
    expect(mapDashboardCarRow({ ...row, car_images: [], car_features: [] })).toMatchObject({ images: [], features: [] });
  });
});
