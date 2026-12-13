import { describe, expect, it } from "vitest";
import type { Car } from "./dashboard-vehicles.vm";
import { vehicleSchema } from "./dashboard-vehicles.schema";
import {
  firstInvalidField,
  getVehicleFormDefaults,
  hasElectricFields,
  toOptimisticVehicle,
} from "./dashboard-vehicles.form";

// T-12e/T-15c1b · AC-24 (specs/001-lebauto.md): crear y editar vehículos con los valores del diálogo.
const car: Car = {
  id: "v1",
  brand: "Tesla",
  model: "Model 3",
  variant: "Long Range",
  condition: "Seminuevo",
  price: 39900,
  location: "Madrid",
  year: 2022,
  mileage: 15000,
  bodyType: "Berlina",
  fuel: "Eléctrico",
  transmission: "Automático",
  environmentalTag: "CERO",
  drivetrain: "4x4",
  power: 440,
  color: "Blanco",
  doors: 4,
  seats: 5,
  electricRange: 600,
  batteryCapacity: 75,
  chargingTime: 8,
  fastCharge: true,
  chargingPort: "CCS",
  images: ["a.jpg"],
  ivaDeductible: true,
  monthlyPrice: 450,
  financePrice: 37900,
  features: ["f1"],
  description: "Impecable",
};

describe("valores del formulario de vehículos (T-12e AC-24)", () => {
  it("un alta empieza en «Seminuevo» (una opción del select), con el año actual y sin id (T-15c1b)", () => {
    const empty = getVehicleFormDefaults(null);
    expect(empty).toMatchObject({ condition: "Seminuevo", year: new Date().getFullYear(), doors: 5, seats: 5, price: 0 });
    expect(empty).not.toHaveProperty("id");
    expect(empty).not.toHaveProperty("images");
  });

  it("al editar copia las columnas del coche y rellena lo que falta con los valores por defecto", () => {
    expect(getVehicleFormDefaults(car)).toMatchObject({
      brand: "Tesla",
      body_type: "Berlina",
      environmental_tag: "CERO",
      engine_displacement: 0,
      electric_range: 600,
      fast_charge: true,
      iva_deductible: true,
    });
    const sparse = getVehicleFormDefaults({ ...car, condition: "", year: 0, doors: 0 });
    expect(sparse).toMatchObject({ condition: "Seminuevo", year: new Date().getFullYear(), doors: 5 });
  });

  it("la fila optimista de una edición conserva id, slug, imágenes y características (T-15c1b)", () => {
    const data = vehicleSchema.parse(getVehicleFormDefaults(car));
    const previous = { ...car, slug: "tesla-model-3-v1" };
    expect(toOptimisticVehicle(data, "v1", previous)).toEqual({ ...previous, engineDisplacement: 0 });
  });

  it("la fila optimista de un alta usa el id temporal, sin imágenes ni características (T-15c1b)", () => {
    const data = vehicleSchema.parse({ ...getVehicleFormDefaults(null), brand: "Seat", model: "Ibiza", fuel: "Gasolina", color: "Rojo", price: 9000 });
    const row = toOptimisticVehicle(data, "tmp", null);
    expect(row).toMatchObject({ id: "tmp", bodyType: "", transmission: "", condition: "Seminuevo", images: [], features: [] });
  });

  it("al enviar con errores elige la primera pestaña (en su orden) con un error y su campo (T-15c1b)", () => {
    expect(firstInvalidField(["price", "fuel"])).toEqual({ tab: "technical", field: "fuel" });
    expect(firstInvalidField(["description", "brand"])).toEqual({ tab: "general", field: "brand" });
    expect(firstInvalidField(["price"])).toEqual({ tab: "pricing", field: "price" });
    expect(firstInvalidField([])).toBeNull();
  });

  it("solo eléctricos e híbridos enchufables muestran los campos de batería y carga", () => {
    expect(hasElectricFields("Eléctrico")).toBe(true);
    expect(hasElectricFields("Híbrido enchufable")).toBe(true);
    expect(hasElectricFields("Híbrido")).toBe(false);
    expect(hasElectricFields("")).toBe(false);
    expect(hasElectricFields(undefined)).toBe(false);
  });
});
