import { afterEach, describe, expect, it, vi } from "vitest";
import { getVehicleFormDefaults } from "./dashboard-vehicles.form";
import { carFeaturesSchema, carImagesSchema, carImageUploadSchema, updateVehicleSchema, vehicleSchema } from "./dashboard-vehicles.schema";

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
    expect(errorsOf({ ...valid, [field]: "a".repeat(max) })).toEqual({});
    expect(errorsOf({ ...valid, [field]: "a".repeat(max + 1) })).toEqual({ [field]: `Máximo ${max} caracteres` });
  });

  it("las cantidades no pueden ser negativas, ni decimales en columnas enteras, ni desbordar la columna (T-15c1b)", () => {
    expect(errorsOf({ ...valid, power: -1, battery_capacity: 10_000, mileage: 1.5, monthly_price: 100_000_000 })).toEqual({
      power: "No puede ser negativo",
      battery_capacity: "El valor es demasiado alto",
      mileage: "Debe ser un número entero",
      monthly_price: "El valor es demasiado alto",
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
