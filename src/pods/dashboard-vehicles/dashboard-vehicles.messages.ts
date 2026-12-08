// Textos de los avisos del borrado de vehículos (los mismos que antes de T-15c). El de error genérico lo devuelve la
// Server Action (D-16) y los de éxito y error inesperado los pone la isla.
export const VEHICLE_MESSAGES = {
  delete: {
    success: { title: "Vehículo eliminado", description: "El vehículo ha sido eliminado correctamente." },
    errorTitle: "Error",
    failed: "No se pudo eliminar el vehículo. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al eliminar el vehículo.",
  },
  forbidden: "No tienes permiso para realizar esta acción.",
  loadFailed: "No se pudieron cargar los vehículos. Inténtalo de nuevo.",
} as const;
