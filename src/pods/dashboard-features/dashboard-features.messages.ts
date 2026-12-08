// Textos de los avisos del CRUD de características (los mismos que antes de T-15). Los de error genérico los
// devuelve la Server Action (D-16) y los de éxito y error inesperado los pone la isla.
export const FEATURE_MESSAGES = {
  create: {
    success: { title: "Característica añadida", description: "La característica ha sido añadida correctamente." },
    failed: "No se pudo añadir la característica. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al añadir la característica.",
  },
  update: {
    success: { title: "Característica actualizada", description: "La característica ha sido actualizada correctamente." },
    failed: "No se pudo actualizar la característica. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al actualizar la característica.",
  },
  delete: {
    success: { title: "Característica eliminada", description: "La característica ha sido eliminada correctamente." },
    failed: "No se pudo eliminar la característica. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al eliminar la característica.",
  },
  forbidden: "No tienes permiso para realizar esta acción.",
  loadFailed: "No se pudieron cargar las características. Inténtalo de nuevo.",
} as const;

export type FeatureOperation = "create" | "update" | "delete";
