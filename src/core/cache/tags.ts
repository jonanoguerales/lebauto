// Etiquetas de caché compartidas entre la lectura cacheada (`cacheTag`) y la mutación que la invalida
// (`updateTag`). Viven en core porque las usan pods distintos (la ficha lee, el dashboard escribe) y un pod no
// importa de otro. El resto de etiquetas (catálogo, coche, cargadores) llega en la Fase 4.
export const CACHE_TAGS = {
  /** Toda lectura cacheada que muestra nombres de características (hoy, la ficha del coche). */
  features: "features",
} as const;
