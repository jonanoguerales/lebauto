import type { CarRow } from "@/lib/definitions";

/** Columnas mínimas para los agregados (D-17): tarjetas, altas por mes y distribuciones. */
export const OVERVIEW_STATS_SELECT = "price, body_type, fuel, created_at";
/** PostgREST puede devolver `numeric` como texto: el mapper lo convierte con Number(). */
type Price = { price: number | string };

export type OverviewStatsRow = Pick<CarRow, "body_type" | "fuel"> & Price & { created_at: string };

/** Columnas de la lista de vehículos recientes. */
export const OVERVIEW_RECENT_SELECT = "id, brand, model, year, price, condition, created_at";
export type OverviewRecentRow = Pick<CarRow, "id" | "brand" | "model" | "year" | "condition"> & Price & {
  created_at: string;
};
