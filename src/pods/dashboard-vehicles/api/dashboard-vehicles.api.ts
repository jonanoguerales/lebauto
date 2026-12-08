// Acceso a datos de los vehículos del dashboard. Por ahora reexporta las funciones de
// `src/app/supabase/supabase.ts` (cliente de navegador) sin duplicar consultas; `uploadImage`/`deleteImage`
// los comparte con cargadores. `fetchFeatures`/`createFeature` solo los usa FeaturesManagerDialog (T-15c).
// TODO(T-15): pasarán a `dashboard-vehicles.actions.ts` con 'use server', comprobación de admin en el
// servidor, validación Zod, `updateTag` y subida de imágenes con signed URLs; la carga pasará al container.
// T-15 corrige también el bug de `deleteCar`, que borra de `car_documents` en lugar de `documentos`.
export {
  createCar,
  createFeature,
  deleteCar,
  deleteImage,
  fetchCars,
  fetchFeatures,
  updateCar,
  uploadImage,
} from "@/app/supabase/supabase";
