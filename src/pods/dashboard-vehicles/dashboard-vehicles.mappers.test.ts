import { describe, expect, it } from "vitest";
import type { DashboardCarRow } from "./api/dashboard-vehicles.api-model";
import { getVehicleFormDefaults, toOptimisticVehicle } from "./dashboard-vehicles.form";
import { mapDashboardCarRow } from "./dashboard-vehicles.mappers";
import { vehicleSchema } from "./dashboard-vehicles.schema";

// T-15c1a · AC-24 (listado del dashboard), specs/001-lebauto.md: la fila con relaciones embebidas (D-17) da el
// mismo `Car` que el antiguo fetchCars (mapCarFromDB).
const row: DashboardCarRow = {
  id: "c1", brand: "Seat", model: "Ibiza", variant: null, condition: "Seminuevo", price: 12000, location: null,
  year: 2020, mileage: 30000, body_type: "", fuel: "Gasolina", transmission: "Manual", environmental_tag: "C",
  drivetrain: null, power: 95, engine_displacement: null, color: "Rojo", doors: 5, seats: 5, electric_range: null,
  battery_capacity: null, charging_time: null, fast_charge: false, charging_port: null, iva_deductible: false,
  monthly_price: null, finance_price: 11000, description: null, slug: "seat-ibiza-c1",
  length_mm: null, width_mm: null, height_mm: null, weight_kg: null, trunk_liters: null, fuel_tank_liters: null,
  top_speed_kmh: null, acceleration_0_100: null, consumption_combined: null, co2_g_km: null, consumption_cycle: null,
  car_images: [{ image_url: "a.webp" }, { image_url: "b.webp" }],
  car_features: [{ feature_id: "f1" }],
};

// Las 11 columnas técnicas de un coche no eléctrico, todas con valores distintos: un campo olvidado o cruzado se nota.
const specColumns = {
  length_mm: 4969, width_mm: 1911, height_mm: 1420, weight_kg: 1895, trunk_liters: 535, fuel_tank_liters: 73.5,
  top_speed_kmh: 250, acceleration_0_100: 6.4, consumption_combined: 5.9, co2_g_km: 156, consumption_cycle: "NEDC",
} as const;
const specFields = {
  lengthMm: 4969, widthMm: 1911, heightMm: 1420, weightKg: 1895, trunkLiters: 535, fuelTankLiters: 73.5,
  topSpeedKmh: 250, acceleration0To100: 6.4, consumptionCombined: 5.9, co2GKm: 156, consumptionCycle: "NEDC",
};

describe("los 11 datos técnicos, campo a campo (AC-9, T-22g4)", () => {
  const vehicle = mapDashboardCarRow({ ...row, ...specColumns });
  const saved = vehicleSchema.parse(getVehicleFormDefaults(vehicle));

  it("cada columna llega a su campo del coche", () => {
    expect(vehicle).toMatchObject(specFields);
  });

  it("abrir el formulario y guardar sin tocar nada devuelve los mismos valores", () => {
    expect(saved).toMatchObject(specColumns);
  });

  it("la fila optimista de un alta los lleva todos (sin coche anterior que tape un olvido)", () => {
    expect(toOptimisticVehicle(saved, "tmp", null)).toMatchObject(specFields);
  });
});

describe("mapDashboardCarRow (AC-24)", () => {
  it("pasa a camelCase, los null a undefined y las relaciones a listas", () => {
    expect(mapDashboardCarRow(row)).toMatchObject({
      id: "c1", bodyType: "", environmentalTag: "C", variant: undefined, location: undefined, power: 95,
      engineDisplacement: undefined, financePrice: 11000, monthlyPrice: undefined, slug: "seat-ibiza-c1",
      images: ["a.webp", "b.webp"], features: ["f1"],
    });
  });

  it("los datos técnicos conservan el 0 y el ciclo; los null quedan sin definir (AC-9, T-22g4)", () => {
    const vehicle = mapDashboardCarRow({ ...row, length_mm: 4059, co2_g_km: 0, acceleration_0_100: 10.4, consumption_cycle: "NEDC" });
    expect(vehicle).toMatchObject({ lengthMm: 4059, co2GKm: 0, acceleration0To100: 10.4, consumptionCycle: "NEDC" });
    expect(Object.values(mapDashboardCarRow(row))).not.toContain(null);
  });

  it("sin imágenes ni características da listas vacías", () => {
    expect(mapDashboardCarRow({ ...row, car_images: [], car_features: [] })).toMatchObject({ images: [], features: [] });
  });
});
