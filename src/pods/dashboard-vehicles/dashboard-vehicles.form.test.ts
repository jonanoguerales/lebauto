import { describe, expect, it } from "vitest";
import type { Car } from "./dashboard-vehicles.vm";
import { vehicleSchema } from "./dashboard-vehicles.schema";
import {
  getInitialVehicleFormValues,
  getVehicleFormDefaults,
  hasElectricFields,
  toVehicleSaveData,
} from "./dashboard-vehicles.form";

// T-12e · AC-24 (specs/001-lebauto.md): crear y editar vehículos con los mismos valores que el diálogo original.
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
  it("useForm arranca con 'Seminuevo' y el reinicio de un alta con 'Nuevo', como en el original", () => {
    const year = new Date().getFullYear();
    expect(getInitialVehicleFormValues()).toMatchObject({ condition: "Seminuevo", year, doors: 5, seats: 5, price: 0 });
    const empty = getVehicleFormDefaults(null);
    expect(empty).toEqual({ ...getInitialVehicleFormValues(), condition: "Nuevo" });
    expect(empty.id).toBeUndefined();
  });

  it("al editar copia el coche y rellena lo que falta con los mismos valores por defecto", () => {
    expect(getVehicleFormDefaults(car)).toMatchObject({
      id: "v1",
      brand: "Tesla",
      body_type: "Berlina",
      environmental_tag: "CERO",
      engine_displacement: 0,
      electric_range: 600,
      fast_charge: true,
      iva_deductible: true,
      images: ["a.jpg"],
      features: ["f1"],
    });
    const sparse = getVehicleFormDefaults({ ...car, condition: "", year: 0, doors: 0, features: undefined });
    expect(sparse).toMatchObject({ condition: "Nuevo", year: new Date().getFullYear(), doors: 5, features: [] });
  });

  it("el envío vuelve a un Car con los mismos datos y conserva el id", () => {
    const data = vehicleSchema.parse(getVehicleFormDefaults(car));
    expect(toVehicleSaveData(data)).toEqual({ ...car, engineDisplacement: 0 });
  });

  it("un alta recibe un id nuevo y los textos opcionales vacíos quedan como cadena vacía", () => {
    const data = vehicleSchema.parse({ ...getVehicleFormDefaults(null), brand: "Seat", model: "Ibiza", fuel: "Gasolina", color: "Rojo", price: 9000 });
    const saved = toVehicleSaveData(data);
    expect(saved.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(saved).toMatchObject({ bodyType: "", transmission: "", environmentalTag: "", condition: "Nuevo" });
  });

  it("solo eléctricos e híbridos enchufables muestran los campos de batería y carga", () => {
    expect(hasElectricFields("Eléctrico")).toBe(true);
    expect(hasElectricFields("Híbrido enchufable")).toBe(true);
    expect(hasElectricFields("Híbrido")).toBe(false);
    expect(hasElectricFields("")).toBe(false);
    expect(hasElectricFields(undefined)).toBe(false);
  });
});
