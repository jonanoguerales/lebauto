// Textos de los avisos del CRUD de vehículos (los mismos que antes de T-15c). Los de error genérico los devuelve la
// Server Action (D-16) y los de éxito y error inesperado los pone la isla.
const SAVE_UNEXPECTED = "Ocurrió un error al guardar el vehículo. Verifica los datos e inténtalo de nuevo.";

export const VEHICLE_MESSAGES = {
  create: {
    success: { title: "Vehículo añadido", description: "El vehículo ha sido añadido correctamente." },
    errorTitle: "Error",
    failed: "No se pudo añadir el vehículo. Inténtalo de nuevo.",
    unexpected: SAVE_UNEXPECTED,
  },
  update: {
    success: { title: "Vehículo actualizado", description: "El vehículo ha sido actualizado correctamente." },
    errorTitle: "Error",
    failed: "No se pudo actualizar el vehículo. Inténtalo de nuevo.",
    unexpected: SAVE_UNEXPECTED,
  },
  delete: {
    success: { title: "Vehículo eliminado", description: "El vehículo ha sido eliminado correctamente." },
    errorTitle: "Error",
    failed: "No se pudo eliminar el vehículo. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al eliminar el vehículo.",
  },
  forbidden: "No tienes permiso para realizar esta acción.",
  loadFailed: "No se pudieron cargar los vehículos. Inténtalo de nuevo.",
} as const;

export type VehicleOperation = "create" | "update" | "delete";
