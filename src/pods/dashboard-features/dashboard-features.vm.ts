// `Feature` se queda en `@/lib/definitions` porque también lo usan los vehículos (supabase.ts y
// FeaturesManagerDialog); aquí solo se reexporta para el pod.
import type { Feature } from "@/lib/definitions";

export type { Feature };

export type FeatureSortField = keyof Feature;
export type SortDirection = "asc" | "desc";

export interface FeatureSort {
  field: FeatureSortField | null;
  direction: SortDirection;
}
