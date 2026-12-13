// `Car` y `Feature` se quedan en `@/lib/definitions` porque también los usan la parte pública, supabase.ts,
// los mappers y los otros pods del dashboard; aquí solo se reexportan para el pod.
import type { Car, Feature } from "@/lib/definitions";
import type { SortState } from "@/common/helpers/sort";

export type { Car, Feature };

export type VehicleSortField = keyof Car;
export type VehicleSort = SortState<VehicleSortField>;

// Lo que necesita el gestor de imágenes: el id para la carpeta de Storage y el nombre para los textos.
export type ImageManagerVehicle = Pick<Car, "id" | "brand" | "model" | "images">;

/** Resultado de las Server Actions: el dato o un mensaje genérico en español (D-16). */
export type VehicleActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Lo que necesita el navegador para subir la imagen con la URL firmada y guardar después su URL pública. */
export interface CarImageUpload {
  path: string;
  token: string;
  publicUrl: string;
}
