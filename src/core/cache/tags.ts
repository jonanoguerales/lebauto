// Etiquetas de caché compartidas entre la lectura cacheada (`cacheTag`) y la mutación que la invalida
// (`updateTag`). Viven en core porque las usan pods distintos (la ficha lee, el dashboard escribe) y un pod no
// importa de otro.
export const CACHE_TAGS = {
  /** Toda lectura cacheada que muestra nombres de características (hoy, la ficha del coche). */
  features: "features",
  /**
   * Toda lectura cacheada de cargadores: listado, ficha y portada. Basta una: son pocos, la portada y el listado
   * muestran todos, y al renombrar cambia el slug, así que una etiqueta por slug no invalidaría la ficha antigua.
   */
  chargers: "chargers",
  /**
   * Toda lectura cacheada de coches: ficha, eléctricos de la portada y opciones de los filtros del catálogo.
   * Basta una por el mismo motivo: el slug cambia al editar marca, modelo, km o año, así que una etiqueta por slug
   * no invalidaría la ficha antigua, y portada y filtros dependen de cualquier coche. La página del catálogo no
   * está cacheada (lee la sesión con el cliente de servidor), así que no necesita etiqueta.
   */
  cars: "cars",
} as const;
