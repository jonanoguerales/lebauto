// `Charger` se queda en `@/lib/definitions` porque también lo usan la parte pública (charger-list,
// charger-detail); aquí solo se reexporta para el pod.
import type { Charger } from "@/lib/definitions";
import type { SortState } from "@/common/helpers/sort";

export type { Charger };

export type ChargerCategory = Charger["category"];
export type ChargerSortField = keyof Charger;
export type ChargerSort = SortState<ChargerSortField>;

/** Resultado de las Server Actions: el dato guardado o un mensaje genérico en español (D-16). */
export type ChargerActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Lo que necesita el navegador para subir la imagen con la URL firmada y guardar después su URL pública. */
export interface ChargerImageUpload {
  path: string;
  token: string;
  publicUrl: string;
}
