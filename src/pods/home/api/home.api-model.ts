import type { CarRow } from "@/lib/definitions";

/** Columnas de `cars` que lee la tarjeta de la portada (las que usa el mapper; D-17: solo las necesarias). */
export const HOME_ELECTRIC_VEHICLE_COLUMNS = [
  "id",
  "slug",
  "brand",
  "model",
  "variant",
  "condition",
  "price",
  "monthly_price",
  "iva_deductible",
  "year",
  "mileage",
  "power",
  "fuel",
  "environmental_tag",
] as const;

/** Coche eléctrico con sus imágenes embebidas (`car_images(image_url)`), ya ordenadas por la consulta. */
export type HomeElectricVehicleRow = Pick<CarRow, (typeof HOME_ELECTRIC_VEHICLE_COLUMNS)[number]> & {
  car_images: { image_url: string }[];
};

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
