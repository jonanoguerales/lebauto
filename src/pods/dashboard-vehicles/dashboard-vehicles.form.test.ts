import { describe, expect, it } from "vitest";
import type { Car } from "./dashboard-vehicles.vm";
import { vehicleSchema } from "./dashboard-vehicles.schema";
import {
  firstInvalidField,
  getMonthlyPayment,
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
  monthlyPrice: 482,
  financePrice: 37900,
  lengthMm: 4694,
  acceleration0To100: 4.4,
  consumptionCombined: 14.7,
  co2GKm: 0,
  consumptionCycle: "WLTP",
  features: ["f1"],
  description: "Impecable",
};

describe("valores del formulario de vehículos (T-12e AC-24)", () => {
  it("un alta empieza en «Seminuevo» (una opción del select), con el año actual y sin id (T-15c1b)", () => {
    const empty = getVehicleFormDefaults(null);
    expect(empty).toMatchObject({ condition: "Seminuevo", year: new Date().getFullYear(), doors: 5, seats: 5, price: "0" });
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

  it("los datos técnicos y su foco de errores están en la pestaña Técnico (AC-9, T-22g4)", () => {
    for (const field of ["length_mm", "width_mm", "height_mm", "weight_kg", "trunk_liters", "fuel_tank_liters", "top_speed_kmh",
      "acceleration_0_100", "consumption_combined", "co2_g_km", "consumption_cycle"]) {
      expect(firstInvalidField(["price", field])).toEqual({ tab: "technical", field });
    }
  });

  it("los datos técnicos salen en formato español, el 0 se ve y el que falta queda vacío (AC-9, T-22g4)", () => {
    expect(getVehicleFormDefaults(car)).toMatchObject({
      length_mm: "4694", acceleration_0_100: "4,4", consumption_combined: "14,7", co2_g_km: "0", consumption_cycle: "WLTP",
      width_mm: "", weight_kg: "", fuel_tank_liters: "",
    });
    expect(getVehicleFormDefaults(null)).toMatchObject({ length_mm: "", co2_g_km: "", consumption_cycle: "" });
  });

  it("guardar sin tocar nada no cambia los datos técnicos; vaciar uno lo borra (AC-9, T-22g4)", () => {
    const defaults = getVehicleFormDefaults(car);
    expect(vehicleSchema.parse(defaults)).toMatchObject({
      length_mm: 4694, width_mm: null, acceleration_0_100: 4.4, consumption_combined: 14.7, co2_g_km: 0, consumption_cycle: "WLTP",
    });
    const cleared = toOptimisticVehicle(vehicleSchema.parse({ ...defaults, length_mm: "", consumption_cycle: "" }), "v1", car);
    expect(cleared.lengthMm).toBeUndefined();
    expect(cleared.consumptionCycle).toBeUndefined();
    expect(cleared.co2GKm).toBe(0);
  });

  it("la cuota sale del precio financiado o, si es 0 o falta, del precio; también con lo escrito a medias (AC-9, T-22g4)", () => {
    expect(getMonthlyPayment({ price: 31900, finance_price: 30900 })).toBe(393);
    expect(getMonthlyPayment({ price: "30900", finance_price: "0" })).toBe(393);
    expect(getMonthlyPayment({ price: 30900 })).toBe(393);
    for (const price of ["", "-", undefined]) expect(getMonthlyPayment({ price, finance_price: "" })).toBe(0);
  });

  it("la cuota entiende la coma, también a medio escribir, y no toma los miles por euros (AC-9, T-22f1)", () => {
    expect(getMonthlyPayment({ price: "30900,00", finance_price: "" })).toBe(393);
    expect(getMonthlyPayment({ price: "30900,", finance_price: "0" })).toBe(393);
    expect(getMonthlyPayment({ price: "30.900", finance_price: "0" })).toBe(0);
  });

  it("los precios salen con coma decimal y se guardan igual (AC-24, T-22f1)", () => {
    const defaults = getVehicleFormDefaults({ ...car, price: 20000.5, financePrice: undefined });
    expect(defaults).toMatchObject({ price: "20000,5", finance_price: "0" });
    expect(vehicleSchema.parse(defaults)).toMatchObject({ price: 20000.5, finance_price: 0 });
  });

  it("los decimales eléctricos salen con coma y se guardan igual (AC-24, T-22g5)", () => {
    const defaults = getVehicleFormDefaults({ ...car, batteryCapacity: 75.5, chargingTime: undefined });
    expect(defaults).toMatchObject({ battery_capacity: "75,5", charging_time: "0" });
    expect(vehicleSchema.parse(defaults)).toMatchObject({ battery_capacity: 75.5, charging_time: 0 });
  });

  it("al pasar de eléctrico a gasolina la fila optimista pierde los datos eléctricos (AC-9, T-22g5)", () => {
    const data = vehicleSchema.parse({ ...getVehicleFormDefaults(car), fuel: "Gasolina" });
    const row = toOptimisticVehicle(data, "v1", car);
    for (const field of ["electricRange", "batteryCapacity", "chargingTime", "chargingPort"] as const) expect(row[field]).toBeUndefined();
    expect(row.fastCharge).toBe(false);
  });

  it("la fila optimista lleva la cuota calculada, no la que tenía el coche (AC-9, T-22g4)", () => {
    const data = vehicleSchema.parse({ ...getVehicleFormDefaults(car), finance_price: 30900 });
    expect(toOptimisticVehicle(data, "v1", car).monthlyPrice).toBe(393);
  });

  it("solo eléctricos e híbridos enchufables muestran los campos de batería y carga", () => {
    expect(hasElectricFields("Eléctrico")).toBe(true);
    expect(hasElectricFields("Híbrido enchufable")).toBe(true);
    expect(hasElectricFields(" híbrido enchufable ")).toBe(true);
    expect(hasElectricFields("Híbrido")).toBe(false);
    expect(hasElectricFields("")).toBe(false);
    expect(hasElectricFields(undefined)).toBe(false);
  });
});
