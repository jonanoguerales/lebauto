import { z } from "zod";
import { featureNameSchema } from "@/core/features/feature-name";
import { CAR_IMAGE_MAX_BYTES, CAR_IMAGE_TYPES } from "./dashboard-vehicles.storage";

// Esquema del formulario de vehículos del dashboard: lo usan el diálogo (cliente) y las Server Actions (D-12).
// Límites alineados con los CHECK de `cars` (0001_schema.sql); donde la base no limita el texto, uno razonable para
// que nada llegue a la base con un error de Postgres. Solo columnas de `cars`: imágenes y características se
// gestionan aparte (T-15c2).

const text = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).optional();
const requiredText = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, `Máximo ${max} caracteres`);
// Cantidades opcionales (>= 0 en la base). `max` evita desbordar integer o numeric(p, s).
const amount = (max: number, integer = false) => {
  const number = z.coerce.number<number>().nonnegative("No puede ser negativo").max(max, "El valor es demasiado alto");
  return (integer ? number.int("Debe ser un número entero") : number).optional();
};
const MAX_INTEGER = 2_147_483_647;
const units = (label: string) =>
  z.coerce.number<number>().int("Debe ser un número entero").min(1, `El número de ${label} debe ser al menos 1`).max(9, `Máximo 9 ${label}`);

export const vehicleSchema = z.object({
  brand: requiredText(60, "La marca es obligatoria"),
  model: requiredText(80, "El modelo es obligatorio"),
  variant: text(80),
  condition: requiredText(30, "El estado es obligatorio"),
  // Mínimo 0,01: numeric(12, 2) redondearía un precio menor a 0 y violaría el CHECK price > 0.
  price: z.coerce.number<number>().min(0.01, "El precio debe ser mayor a 0").max(9_999_999_999, "El precio es demasiado alto"),
  location: text(80),
  // El año máximo (el siguiente al actual) se calcula al validar, no al cargar el módulo.
  year: z.coerce
    .number<number>()
    .int("Debe ser un número entero")
    .min(1900, "El año debe ser mayor a 1900")
    .refine((year) => year <= new Date().getFullYear() + 1, "El año no puede ser posterior al próximo"),
  mileage: z.coerce
    .number<number>()
    .int("Debe ser un número entero")
    .nonnegative("El kilometraje no puede ser negativo")
    .max(MAX_INTEGER, "El valor es demasiado alto"),
  body_type: text(40),
  fuel: requiredText(40, "El tipo de combustible es obligatorio"),
  transmission: text(40),
  environmental_tag: text(40),
  drivetrain: text(40),
  power: amount(MAX_INTEGER, true),
  engine_displacement: amount(MAX_INTEGER, true),
  color: requiredText(40, "El color es obligatorio"),
  doors: units("puertas"),
  seats: units("asientos"),
  electric_range: amount(MAX_INTEGER, true),
  battery_capacity: amount(9_999.9),
  charging_time: amount(9_999.9),
  fast_charge: z.boolean().optional(),
  charging_port: text(40),
  iva_deductible: z.boolean().optional(),
  monthly_price: amount(99_999_999),
  finance_price: amount(9_999_999_999),
  description: text(5000),
});

export const vehicleIdSchema = z.uuid();
export const updateVehicleSchema = vehicleSchema.extend({ id: vehicleIdSchema });

// Imagen que se va a subir: los mismos tipos y tamaño que el bucket. Lo comprueban el diálogo y la acción que firma.
export const carImageFileSchema = z.object({
  contentType: z.enum(CAR_IMAGE_TYPES, { error: "La imagen debe ser JPG, PNG, WebP o AVIF." }),
  size: z.number().int().positive("La imagen está vacía.").max(CAR_IMAGE_MAX_BYTES, "La imagen no puede superar los 5 MB."),
});
export const carImageUploadSchema = carImageFileSchema.extend({ carId: vehicleIdSchema });

// Imágenes que quedan al guardar, en orden. Sin repetidas: `car_images` tiene unique (car_id, image_url).
export const carImagesSchema = z.object({
  carId: vehicleIdSchema,
  images: z
    .array(z.string().max(1000))
    .max(50)
    .refine((images) => new Set(images).size === images.length),
});

// Características que quedan marcadas al guardar (ids de `features`), sin repetidas.
export const carFeaturesSchema = z.object({
  carId: vehicleIdSchema,
  featureIds: z
    .array(z.uuid())
    .max(500)
    .refine((ids) => new Set(ids).size === ids.length),
});
export const createCarFeatureSchema = z.object({ name: featureNameSchema });

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
export type VehicleFormInput = z.input<typeof vehicleSchema>;
