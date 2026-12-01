import type { CarRow } from "@/lib/definitions";

/** Fila de `cars` (`select("*")`) con las URLs de sus imágenes, como la devolvía el antiguo fetchElectricVehicles. */
export type HomeElectricVehicleRow = CarRow & { images: string[] };

// Fila de `chargers` (supabase/migrations/0001_schema.sql). La consulta es `select("*")` como el antiguo
// fetchChargers; aquí solo se tipan las columnas que lee la tarjeta.
export interface HomeChargerRow {
  id: string;
  slug: string | null;
  name: string;
  brand: string | null;
  power_kw: number;
  connector_type: string;
  price_eur: number;
  installation_cost_eur: number | null;
  features: string[] | null;
  description: string | null;
  image_url: string | null;
  category: "home" | "community" | "business";
}
