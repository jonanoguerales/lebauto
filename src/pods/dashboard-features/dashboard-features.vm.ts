// `Feature` se queda en `@/lib/definitions` porque también lo usan los vehículos (supabase.ts y
// FeaturesManagerDialog); aquí solo se reexporta para el pod.
import type { Feature } from "@/lib/definitions";
import type { SortState } from "@/common/helpers/sort";

export type { Feature };

export type FeatureSortField = keyof Feature;
export type FeatureSort = SortState<FeatureSortField>;

/** Resultado de una Server Action del pod: el dato o un mensaje genérico para el aviso (D-16). */
export type FeatureActionResult<T> = { ok: true; data: T } | { ok: false; error: string };
