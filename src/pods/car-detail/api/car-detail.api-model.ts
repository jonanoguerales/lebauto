import type { CarRow } from "@/lib/definitions";

// Fila de `cars` que lee la ficha (`select("*")`). `CarRow` es compartida con el resto de src/ y no tiene las
// columnas del concesionario (supabase/migrations/0001_schema.sql), así que se añaden aquí.
export interface CarDetailRow extends CarRow {
  dealership_name: string | null;
  dealership_address: string | null;
  dealership_phone: string | null;
  dealership_hours_weekdays: string | null;
  dealership_hours_saturday: string | null;
  dealership_hours_sunday_status: string | null;
  latitude: number | null;
  longitude: number | null;
}

/** Fila de la ficha con las URLs de sus imágenes y los nombres de sus características. */
export type CarDetailRowWithRelations = CarDetailRow & {
  images: string[];
  features: string[];
};
