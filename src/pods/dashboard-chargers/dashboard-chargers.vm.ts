// `Charger` se queda en `@/lib/definitions` porque también lo usan la parte pública (charger-list,
// charger-detail) y supabase.ts; aquí solo se reexporta para el pod.
import type { Charger } from "@/lib/definitions";
import type { SortState } from "@/common/helpers/sort";

export type { Charger };

export type ChargerCategory = Charger["category"];
export type ChargerSortField = keyof Charger;
export type ChargerSort = SortState<ChargerSortField>;
