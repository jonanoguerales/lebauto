// El `Car` común y `Feature` se quedan en `@/lib/definitions` porque también los usan la parte pública, supabase.ts,
// los mappers y los otros pods del dashboard; aquí se reexporta `Feature` y se amplía `Car`.
import type { Car as BaseCar, Feature } from "@/lib/definitions";
import type { SortState } from "@/common/helpers/sort";

export type { Feature };

export const CONSUMPTION_CYCLES = ["WLTP", "NEDC", "EPA"] as const;
export type ConsumptionCycle = (typeof CONSUMPTION_CYCLES)[number];

/** Coche del dashboard: el común más los datos técnicos de la ficha (AC-9). Sin definir = dato que no se conoce. */
export interface Car extends BaseCar {
  lengthMm?: number;
  widthMm?: number;
  heightMm?: number;
  weightKg?: number;
  trunkLiters?: number;
  fuelTankLiters?: number;
  topSpeedKmh?: number;
  acceleration0To100?: number;
  consumptionCombined?: number;
  co2GKm?: number;
  consumptionCycle?: ConsumptionCycle;
}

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
