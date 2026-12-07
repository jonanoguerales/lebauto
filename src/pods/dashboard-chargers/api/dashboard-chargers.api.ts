// Acceso a datos de los cargadores del dashboard. Por ahora reexporta las funciones de
// `src/app/supabase/supabase.ts` (cliente de navegador) sin duplicar consultas; `uploadImage` y
// `deleteImage` también los usan los vehículos (T-12d).
// TODO(T-15): pasarán a `dashboard-chargers.actions.ts` con 'use server', comprobación de admin en el
// servidor, validación Zod, `updateTag` y subida de imágenes con signed URLs; la carga pasará al container.
export {
  createCharger,
  deleteCharger,
  deleteImage,
  fetchChargers,
  updateCharger,
  uploadImage,
} from "@/app/supabase/supabase";
