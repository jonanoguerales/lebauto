/** Órdenes del listado (AC-5). «recent» es el de por defecto y no se escribe en la URL. */
export const CATALOG_SORTS = ["recent", "price-asc", "price-desc", "km-asc"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];
export const DEFAULT_SORT: CatalogSort = "recent";

/** Valor de `?sort=`: cualquier valor desconocido (o ausente) es el orden por defecto. */
export function parseSort(value: string | null | undefined): CatalogSort {
  return (CATALOG_SORTS as readonly string[]).includes(value ?? "") ? (value as CatalogSort) : DEFAULT_SORT;
}
