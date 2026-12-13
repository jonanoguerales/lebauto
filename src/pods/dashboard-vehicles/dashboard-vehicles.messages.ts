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
  images: {
    success: { title: "Imágenes actualizadas", description: "Las imágenes del vehículo han sido actualizadas correctamente." },
    errorTitle: "Error",
    failed: "No se pudieron actualizar las imágenes. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al guardar las imágenes.",
  },
  features: {
    success: {
      title: "Características actualizadas",
      description: "Las características del vehículo han sido actualizadas correctamente.",
    },
    errorTitle: "Error",
    failed: "No se pudieron actualizar las características. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al guardar las características.",
  },
  featureCreate: {
    success: { title: "Característica añadida", description: "La característica ha sido añadida correctamente." },
    errorTitle: "Error",
    failed: "No se pudo añadir la característica. Inténtalo de nuevo.",
    unexpected: "Ocurrió un error al añadir la característica.",
  },
  featuresLoadFailed: "No se pudieron cargar las características. Inténtalo de nuevo.",
  upload: { failed: "No se pudo subir la imagen." },
  forbidden: "No tienes permiso para realizar esta acción.",
  loadFailed: "No se pudieron cargar los vehículos. Inténtalo de nuevo.",
} as const;

export type VehicleOperation = "create" | "update" | "delete" | "images" | "features" | "featureCreate" | "upload";
export type VehicleMutation = Exclude<VehicleOperation, "featureCreate" | "upload">;
