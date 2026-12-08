// Textos de los avisos del CRUD de cargadores (los mismos que antes de T-15). Los de error genérico los devuelve
// la Server Action (D-16) y los de éxito y error inesperado los pone la isla.
export const CHARGER_MESSAGES = {
  create: {
    success: { title: "Cargador añadido", description: "El cargador ha sido añadido correctamente." },
    errorTitle: "Error al guardar",
    failed: "No se pudo crear el cargador.",
    unexpected: "Ocurrió un error al guardar el cargador. Verifica los datos e inténtalo de nuevo.",
  },
  update: {
    success: { title: "Cargador actualizado", description: "El cargador ha sido actualizado correctamente." },
    errorTitle: "Error al guardar",
    failed: "No se pudo actualizar el cargador.",
    unexpected: "Ocurrió un error al guardar el cargador. Verifica los datos e inténtalo de nuevo.",
  },
  delete: {
    success: { title: "Cargador eliminado", description: "El cargador ha sido eliminado correctamente." },
    errorTitle: "Error",
    failed: "No se pudo eliminar el cargador. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al eliminar el cargador.",
  },
  upload: {
    failed: "No se pudo subir la nueva imagen.",
  },
  forbidden: "No tienes permiso para realizar esta acción.",
  loadFailed: "No se pudieron cargar los cargadores. Inténtalo de nuevo.",
} as const;

export type ChargerOperation = "create" | "update" | "delete" | "upload";
