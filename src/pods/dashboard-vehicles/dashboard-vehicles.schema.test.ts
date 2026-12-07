import { describe, expect, it } from "vitest";
import { getVehicleFormDefaults } from "./dashboard-vehicles.form";
import { vehicleSchema } from "./dashboard-vehicles.schema";

// T-12e · AC-24 (specs/001-lebauto.md): el esquema sacado del diálogo valida igual que antes.
function errorsOf(input: unknown) {
  const result = vehicleSchema.safeParse(input);
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
}

const valid = { ...getVehicleFormDefaults(null), brand: "BMW", model: "X5", fuel: "Diésel", color: "Negro", price: 1000 };

describe("vehicleSchema (T-12e AC-24)", () => {
  it("acepta un vehículo completo y convierte los números que llegan como texto", () => {
    const result = vehicleSchema.parse({ ...valid, price: "25000", year: "2020", mileage: "1000", doors: "3" });
    expect(result).toMatchObject({ price: 25000, year: 2020, mileage: 1000, doors: 3, images: [], features: [] });
  });

  it("el formulario vacío de un alta da los mensajes de los campos obligatorios", () => {
    expect(errorsOf(getVehicleFormDefaults(null))).toEqual({
      brand: "La marca es obligatoria",
      model: "El modelo es obligatorio",
      price: "El precio debe ser mayor a 0",
      fuel: "El tipo de combustible es obligatorio",
      color: "El color es obligatorio",
    });
  });

  it("rechaza año, kilometraje, puertas y plazas fuera de rango con sus mensajes", () => {
    const nextYear = new Date().getFullYear() + 1;
    expect(errorsOf({ ...valid, year: 1899, mileage: -1, doors: 0, seats: 0 })).toEqual({
      year: "El año debe ser mayor a 1900",
      mileage: "El kilometraje no puede ser negativo",
      doors: "El número de puertas debe ser al menos 2",
      seats: "El número de asientos debe ser al menos 2",
    });
    expect(errorsOf({ ...valid, year: nextYear })).toEqual({});
    expect(Object.keys(errorsOf({ ...valid, year: nextYear + 1 }))).toEqual(["year"]);
  });

  it("si faltan imágenes y características las deja como listas vacías", () => {
    expect(vehicleSchema.parse({ ...valid, images: undefined, features: undefined })).toMatchObject({ images: [], features: [] });
  });
});
