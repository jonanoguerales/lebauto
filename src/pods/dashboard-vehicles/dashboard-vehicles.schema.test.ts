import { afterEach, describe, expect, it, vi } from "vitest";
import { getMonthlyPayment, getVehicleFormDefaults } from "./dashboard-vehicles.form";
import {
  carFeaturesSchema,
  carImagesSchema,
  carImageUploadSchema,
  updateVehicleSchema,
  vehicleSchema,
  type VehicleFormInput,
} from "./dashboard-vehicles.schema";

// T-12e/T-15c1b · AC-24 (specs/001-lebauto.md): el mismo esquema valida en el diálogo y en las Server Actions
// (D-12), con los límites de los CHECK de `cars` (0001_schema.sql).
function errorsOf(input: unknown) {
  const result = vehicleSchema.safeParse(input);
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
}

const valid = { ...getVehicleFormDefaults(null), brand: "BMW", model: "X5", fuel: "Diésel", color: "Negro", price: 1000 };

afterEach(() => vi.useRealTimers());

describe("vehicleSchema (AC-24)", () => {
  it("acepta un vehículo completo y convierte los números que llegan como texto", () => {
    const result = vehicleSchema.parse({ ...valid, price: "25000", year: "2020", mileage: "1000", doors: "3" });
    expect(result).toMatchObject({ price: 25000, year: 2020, mileage: 1000, doors: 3, condition: "Seminuevo" });
  });

  it("los precios admiten coma decimal y «20.000» no se guarda como 20 € (T-22f1)", () => {
    for (const [text, value] of [["20000,5", 20000.5], ["20000.50", 20000.5], [" 19990 ", 19990]] as const) {
      expect(vehicleSchema.parse({ ...valid, price: text, finance_price: text })).toMatchObject({ price: value, finance_price: value });
    }
    const format = "Escribe solo el número, sin puntos de miles y con dos decimales como máximo";
    for (const text of ["20.000", "20.000,50", "20000 €", "20000,555", "veinte"]) {
      expect(errorsOf({ ...valid, price: text, finance_price: text })).toEqual({ price: format, finance_price: format });
    }
    expect(errorsOf({ ...valid, price: "", finance_price: "" })).toEqual({ price: "El precio debe ser mayor a 0" });
    expect(errorsOf({ ...valid, price: "-5", finance_price: "-5" })).toEqual({
      price: "El precio debe ser mayor a 0",
      finance_price: "No puede ser negativo",
    });
  });

  it("el formulario vacío de un alta da los mensajes de los campos obligatorios", () => {
    expect(errorsOf(getVehicleFormDefaults(null))).toEqual({
      brand: "La marca es obligatoria",
      model: "El modelo es obligatorio",
      price: "El precio debe ser mayor a 0",
      fuel: "El tipo de combustible es obligatorio",
      color: "El color es obligatorio",
    });
    expect(errorsOf({ ...valid, brand: "   ", condition: "" })).toEqual({
      brand: "La marca es obligatoria",
      condition: "El estado es obligatorio",
    });
  });

  it("puertas y plazas van de 1 a 9, con el texto «al menos 1» (T-15c1b)", () => {
    expect(errorsOf({ ...valid, doors: 0, seats: 0 })).toEqual({
      doors: "El número de puertas debe ser al menos 1",
      seats: "El número de asientos debe ser al menos 1",
    });
    expect(errorsOf({ ...valid, doors: 10, seats: 10 })).toEqual({ doors: "Máximo 9 puertas", seats: "Máximo 9 asientos" });
    expect(errorsOf({ ...valid, doors: 1, seats: 9 })).toEqual({});
  });

  it("año desde 1900 hasta el siguiente al actual, calculado al validar (T-15c1b)", () => {
    expect(errorsOf({ ...valid, year: 1899, mileage: -1 })).toEqual({
      year: "El año debe ser mayor a 1900",
      mileage: "El kilometraje no puede ser negativo",
    });
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-06-01T12:00:00Z"));
    expect(errorsOf({ ...valid, year: 2031 })).toEqual({});
    expect(errorsOf({ ...valid, year: 2032 })).toEqual({ year: "El año no puede ser posterior al próximo" });
  });

  it.each([
    ["brand", 60], ["model", 80], ["condition", 30], ["fuel", 40], ["color", 40], ["variant", 80], ["location", 80],
    ["body_type", 40], ["transmission", 40], ["environmental_tag", 40], ["drivetrain", 40], ["charging_port", 40],
    ["description", 5000],
  ])("%s admite hasta %i caracteres (T-15c1b)", (field, max) => {
    expect(errorsOf({ ...valid, fuel: "Eléctrico", [field]: "a".repeat(max) })).toEqual({});
    expect(errorsOf({ ...valid, fuel: "Eléctrico", [field]: "a".repeat(max + 1) })).toEqual({ [field]: `Máximo ${max} caracteres` });
  });

  it("las cantidades no pueden ser negativas, ni decimales en columnas enteras, ni desbordar la columna (T-15c1b)", () => {
    expect(errorsOf({ ...valid, fuel: "Eléctrico", power: -1, battery_capacity: 10_000, mileage: 1.5, finance_price: 1_000_000_000 })).toEqual({
      power: "No puede ser negativo",
      battery_capacity: "El valor es demasiado alto",
      mileage: "Debe ser un número entero",
      finance_price: "El valor es demasiado alto",
    });
  });

  it("año, puertas y plazas con decimales dan el mensaje en español (T-15c1b)", () => {
    expect(errorsOf({ ...valid, year: 2020.5, doors: 2.5, seats: 4.5 })).toEqual({
      year: "Debe ser un número entero",
      doors: "Debe ser un número entero",
      seats: "Debe ser un número entero",
    });
  });

  it("el precio mínimo es 0,01, para que numeric(12, 2) no lo redondee a 0 (T-15c1b)", () => {
    expect(errorsOf({ ...valid, price: 0.001 })).toEqual({ price: "El precio debe ser mayor a 0" });
    expect(errorsOf({ ...valid, price: 0.01 })).toEqual({});
  });

  it("los textos se recortan: uno opcional de solo espacios queda vacío (T-15c1b)", () => {
    expect(vehicleSchema.parse({ ...valid, variant: "   ", location: "  Madrid ", brand: " BMW " })).toMatchObject({
      variant: "",
      location: "Madrid",
      brand: "BMW",
    });
  });

  it("la edición exige un id uuid", () => {
    expect(updateVehicleSchema.safeParse({ ...valid, id: "1" }).success).toBe(false);
    expect(updateVehicleSchema.safeParse({ ...valid, id: "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f" }).success).toBe(true);
  });
});

// T-22g4 · AC-9 (Dashboard): vacío = sin dato (null), nunca 0; límites de los CHECK de la migración 0007.
describe("datos técnicos del vehículo (AC-9, T-22g4)", () => {
  const SPECS = [
    ["length_mm", 1500, 10000], ["width_mm", 1000, 3000], ["height_mm", 800, 4000], ["weight_kg", 300, 10000],
    ["trunk_liters", 0, 20000], ["fuel_tank_liters", 0.1, 300], ["top_speed_kmh", 20, 600],
    ["acceleration_0_100", 0.1, 99.9], ["consumption_combined", 0, 100], ["co2_g_km", 0, 1000],
  ] as const;
  const parse = (input: Partial<VehicleFormInput>) => vehicleSchema.parse({ ...valid, ...input });

  it.each(SPECS)("%s: vacío, espacios o null se guardan como null, nunca como 0", (field) => {
    for (const empty of ["", "  ", null]) expect(parse({ [field]: empty })[field]).toBeNull();
  });

  it.each(SPECS)("%s admite de %d a %d, como su CHECK", (field, min, max) => {
    const step = Number.isInteger(min) && !["consumption_combined"].includes(field) ? 1 : 0.1;
    expect(parse({ [field]: String(min) })[field]).toBe(min);
    expect(parse({ [field]: max })[field]).toBe(max);
    for (const value of [min - step, max + step]) {
      expect(errorsOf({ ...valid, [field]: Number(value.toFixed(1)) })[field]).toMatch(/^Debe estar entre /);
    }
  });

  it("un 0 escrito es un dato: el CO2 de un eléctrico", () => {
    expect(parse({ co2_g_km: "0", trunk_liters: 0 })).toMatchObject({ co2_g_km: 0, trunk_liters: 0 });
  });

  it("los decimales se escriben con coma o con punto, y solo uno (la columna redondearía)", () => {
    expect(parse({ acceleration_0_100: "4,4", consumption_combined: " 14.7 ", fuel_tank_liters: "79,9" })).toMatchObject({
      acceleration_0_100: 4.4, consumption_combined: 14.7, fuel_tank_liters: 79.9,
    });
    expect(errorsOf({ ...valid, acceleration_0_100: "4,45", length_mm: "4694,5" })).toEqual({
      acceleration_0_100: "Usa un decimal como máximo",
      length_mm: "Debe ser un número entero",
    });
  });

  it("lo que no es un número da un mensaje en español, no se guarda como vacío", () => {
    for (const value of ["abc", "4694 mm", "1e3", "1.234,5", "1.234", "0x10"]) {
      expect(errorsOf({ ...valid, length_mm: value })).toEqual({ length_mm: "Escribe solo el número, sin unidades ni puntos de miles" });
    }
  });

  it("el mensaje de los límites lleva formato español", () => {
    expect(errorsOf({ ...valid, length_mm: 12000, acceleration_0_100: 0 })).toEqual({
      length_mm: "Debe estar entre 1500 y 10.000",
      acceleration_0_100: "Debe estar entre 0,1 y 99,9",
    });
  });

  it("el ciclo es WLTP, NEDC, EPA o ninguno", () => {
    expect(parse({ consumption_cycle: "NEDC" }).consumption_cycle).toBe("NEDC");
    expect(parse({ consumption_cycle: "" }).consumption_cycle).toBeNull();
    expect(errorsOf({ ...valid, consumption_cycle: "JC08" })).toEqual({ consumption_cycle: "Elige un ciclo de la lista" });
  });

  it("un campo que no llega queda sin definir: la edición no lo toca", () => {
    const parsed = vehicleSchema.parse({ brand: "BMW", model: "X5", condition: "Nuevo", price: 1, year: 2020, mileage: 0, fuel: "Diésel", color: "Negro", doors: 5, seats: 5 });
    for (const [field] of SPECS) expect(parsed[field]).toBeUndefined();
    expect(parsed.consumption_cycle).toBeUndefined();
  });

  it("un eléctrico no tiene depósito: su campo está oculto y ni se guarda ni bloquea el envío", () => {
    for (const tank of ["60", "abc"]) expect(parse({ fuel: "Eléctrico", fuel_tank_liters: tank }).fuel_tank_liters).toBeNull();
    const id = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
    expect(updateVehicleSchema.parse({ ...valid, id, fuel: "Eléctrico", fuel_tank_liters: 60 })).toMatchObject({ id, fuel_tank_liters: null });
  });

  it("la cuota mensual no es un campo: el esquema la descarta", () => {
    expect(vehicleSchema.parse({ ...valid, monthly_price: 1 })).not.toHaveProperty("monthly_price");
  });

  it("el precio más alto admitido da una cuota que cabe en numeric(10, 2)", () => {
    expect(errorsOf({ ...valid, price: 1_000_000_000 })).toEqual({ price: "El precio es demasiado alto" });
    expect(getMonthlyPayment(parse({ price: 999_999_999 }))).toBeLessThan(100_000_000);
  });
});

// T-22g5 · AC-9 (Dashboard): sin batería que cargar no hay datos eléctricos.
describe("datos eléctricos del vehículo (AC-9, T-22g5)", () => {
  const electric = { electric_range: 600, battery_capacity: "75,5", charging_time: "8.5", charging_port: "CCS", fast_charge: true };
  const saved = { electric_range: 600, battery_capacity: 75.5, charging_time: 8.5, charging_port: "CCS", fast_charge: true };
  const cleared = { electric_range: null, battery_capacity: null, charging_time: null, charging_port: null, fast_charge: false };
  const id = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";

  it.each(["Gasolina", "Diésel", "Híbrido", "Gas licuado (GLP)", "Gas natural (GNC)", "Otros", " Gasolina "])(
    "%s: se vacían en el alta y en la edición, sean válidos o no",
    (fuel) => {
      expect(vehicleSchema.parse({ ...valid, ...electric, fuel })).toMatchObject(cleared);
      const invalid = { electric_range: -1, battery_capacity: "abc", charging_time: 10_000, charging_port: "a".repeat(41), fast_charge: "x" };
      expect(updateVehicleSchema.parse({ ...valid, ...invalid, id, fuel })).toMatchObject({ id, ...cleared });
    },
  );

  it.each(["Eléctrico", "Híbrido enchufable", " Eléctrico ", "eléctrico", "Ele\u0301ctrico"])("%s: se conservan", (fuel) => {
    expect(vehicleSchema.parse({ ...valid, ...electric, fuel })).toMatchObject(saved);
  });

  it("lo que valida el diálogo vuelve a pasar igual por la acción", () => {
    const first = vehicleSchema.parse({ ...valid, ...electric, fuel: "Gasolina" });
    expect(vehicleSchema.parse(first)).toEqual(first);
  });

  it("un eléctrico escrito con espacios tampoco tiene depósito", () => {
    expect(vehicleSchema.parse({ ...valid, fuel: " Eléctrico ", fuel_tank_liters: 60 })).toMatchObject({ fuel: "Eléctrico", fuel_tank_liters: null });
  });

  it("en un eléctrico lo no válido da su mensaje, y vacío se sigue guardando como 0", () => {
    const fuel = "Eléctrico";
    expect(errorsOf({ ...valid, fuel, battery_capacity: "75 kWh", charging_time: "1.200" })).toEqual({
      battery_capacity: "Escribe solo el número, sin unidades ni puntos de miles",
      charging_time: "Escribe solo el número, sin unidades ni puntos de miles",
    });
    expect(errorsOf({ ...valid, fuel, battery_capacity: "77,45", charging_time: "-1" })).toEqual({
      battery_capacity: "Usa un decimal como máximo",
      charging_time: "No puede ser negativo",
    });
    expect(vehicleSchema.parse({ ...valid, fuel, battery_capacity: "", charging_time: "" })).toMatchObject({ battery_capacity: 0, charging_time: 0 });
  });

  it("un combustible que no es texto da error, no una excepción", () => {
    expect(vehicleSchema.safeParse({ ...valid, fuel: 5 }).success).toBe(false);
  });
});

describe("esquemas de imágenes (AC-24, T-15c2a)", () => {
  const carId = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
  const upload = (contentType: string, size: number) => carImageUploadSchema.safeParse({ carId, contentType, size });
  const messages = (contentType: string, size: number) => upload(contentType, size).error?.issues.map((i) => i.message);

  it("la subida admite JPEG, PNG, WebP y AVIF de hasta 5 MB, como el bucket", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp", "image/avif"]) expect(upload(type, 1000).success).toBe(true);
    expect(upload("image/png", 5 * 1024 * 1024).success).toBe(true);
    expect(messages("image/svg+xml", 1000)).toEqual(["La imagen debe ser JPG, PNG, WebP o AVIF."]);
    expect(messages("image/png", 5 * 1024 * 1024 + 1)).toEqual(["La imagen no puede superar los 5 MB."]);
    expect(messages("image/png", 0)).toEqual(["La imagen está vacía."]);
    expect(carImageUploadSchema.safeParse({ carId: "1", contentType: "image/png", size: 1 }).success).toBe(false);
  });

  it("la lista de imágenes no admite repetidas ni más de 50", () => {
    expect(carImagesSchema.safeParse({ carId, images: ["a", "b"] }).success).toBe(true);
    expect(carImagesSchema.safeParse({ carId, images: ["a", "a"] }).success).toBe(false);
    expect(carImagesSchema.safeParse({ carId, images: Array.from({ length: 51 }, (_, i) => `${i}`) }).success).toBe(false);
  });
});

describe("carFeaturesSchema (AC-24, T-15c2b)", () => {
  const carId = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
  const F1 = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";

  it("acepta ids uuid sin repetir, también la lista vacía", () => {
    expect(carFeaturesSchema.safeParse({ carId, featureIds: [] }).success).toBe(true);
    expect(carFeaturesSchema.safeParse({ carId, featureIds: [F1] }).success).toBe(true);
  });

  it("rechaza ids que no son uuid y repetidos", () => {
    expect(carFeaturesSchema.safeParse({ carId, featureIds: ["x"] }).success).toBe(false);
    expect(carFeaturesSchema.safeParse({ carId, featureIds: [F1, F1] }).success).toBe(false);
  });
});
