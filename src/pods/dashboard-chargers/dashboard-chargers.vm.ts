// `Charger` se queda en `@/lib/definitions` porque también lo usan la parte pública (charger-list,
// charger-detail) y supabase.ts; aquí solo se reexporta para el pod.
import type { Charger } from "@/lib/definitions";

export type { Charger };

export type ChargerCategory = Charger["category"];
export type ChargerSortField = keyof Charger;
export type SortDirection = "asc" | "desc";

export interface ChargerSort {
  field: ChargerSortField | null;
  direction: SortDirection;
}
