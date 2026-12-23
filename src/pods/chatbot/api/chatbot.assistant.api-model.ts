import type { CarRow } from "@/lib/definitions";

/** Columnas de `cars` que ve el asistente: las de la lista resumida del stock (D-17: solo las necesarias). */
export const STOCK_CAR_COLUMNS = [
  "slug",
  "brand",
  "model",
  "variant",
  "year",
  "price",
  "monthly_price",
  "mileage",
  "fuel",
  "body_type",
  "transmission",
  "color",
  "environmental_tag",
  "electric_range",
  "power",
  "condition",
  "location",
] as const;

export type StockCarRow = Pick<CarRow, (typeof STOCK_CAR_COLUMNS)[number]>;

/** Coches leídos, del más barato al más caro, y cuántos hay en total (puede haber más de los leídos). */
export interface StockRows {
  rows: StockCarRow[];
  total: number;
}

/** Documento que devuelve `match_documentos`: el texto indexado de un coche. */
export interface CarDocumentRow {
  file_name: string | null;
  content: string;
}
