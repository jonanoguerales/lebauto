// Etiquetas de caché compartidas entre la lectura cacheada (`cacheTag`) y la mutación que la invalida
// (`updateTag`). Viven en core porque las usan pods distintos (la ficha lee, el dashboard escribe) y un pod no
// importa de otro. El resto de etiquetas (catálogo, coche) llega en la Fase 4.
export const CACHE_TAGS = {
  /** Toda lectura cacheada que muestra nombres de características (hoy, la ficha del coche). */
  features: "features",
  /**
   * Toda lectura cacheada de cargadores: listado, ficha y portada. Basta una: son pocos, la portada y el listado
   * muestran todos, y al renombrar cambia el slug, así que una etiqueta por slug no invalidaría la ficha antigua.
   */
  chargers: "chargers",
} as const;
