import type { Route } from "next";

// Lo que comparten el catálogo y quien enlaza a él con filtros (el chatbot): ruta, parámetros y valores tal como están en
// la base de datos.

export const CATALOG_PATH = "/coches-segunda-mano";

/** Valores fijos de cada filtro. Marca y modelo no están aquí: dependen del stock. */
export const CATALOG_VALUES = {
  bodyType: ["SUV", "Berlina", "Compacto", "Cabrio", "Coupe", "Familiar", "Monovolumen", "Pickup"],
  fuel: [
    "Diésel",
    "Gasolina",
    "Eléctrico",
    "Híbrido",
    "Híbrido enchufable",
    "Gas licuado (GLP)",
    "Gas natural (GNC)",
    "Otros",
  ],
  color: [
    "Amarillo",
    "Azul",
    "Beige",
    "Blanco",
    "Granate",
    "Gris / Plata",
    "Marrón",
    "Naranja",
    "Negro",
    "Rojo",
    "Rosa",
    "Verde",
    "Violeta / Lila",
  ],
  transmission: ["Manual", "Automático", "CVT", "DSG / Doble embrague"],
} as const;

const SEARCH_PARAMS = ["brand", "model", "bodyType", "minPrice", "maxPrice", "fuel", "color", "transmission"] as const;

/** Filtros con el nombre que tienen en la URL; varios valores, separados por comas. */
export type CatalogSearch = Partial<Record<(typeof SEARCH_PARAMS)[number], string>>;

/** Enlace al catálogo con esos filtros. */
export function catalogSearchHref(search: CatalogSearch = {}): Route {
  const params = new URLSearchParams();
  for (const param of SEARCH_PARAMS) {
    const value = search[param];
    if (value) params.set(param, value);
  }
  const query = params.toString();
  return query ? `${CATALOG_PATH}?${query}` : CATALOG_PATH;
}
