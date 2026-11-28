import type { CarRow, CarRowWithRelations } from "@/lib/definitions";

// Filas de la BD que usa el catálogo. Se comparten con src/utils/mappers.ts y src/app/supabase/supabase.ts
// (dashboard, portada, ficha), así que de momento se reexportan desde src/lib/definitions.ts.
export type { CarRow, CarRowWithRelations };

/** Fila de `cars` con imágenes opcionales: la consulta filtrada no las trae. */
export type CatalogCarRow = CarRow & { images?: string[] };
