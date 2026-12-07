// Acceso a datos de las características del dashboard. Por ahora reexporta las funciones de
// `src/app/supabase/supabase.ts` (cliente de navegador) sin duplicar consultas; `fetchFeatures` y
// `createFeature` también las usa `FeaturesManagerDialog` de vehículos (T-12d).
// TODO(T-15): pasarán a `dashboard-features.actions.ts` con 'use server', comprobación de admin en el
// servidor, validación Zod y `updateTag`; la carga pasará al container de servidor.
export {
  createFeature,
  deleteFeature,
  fetchFeatures,
  updateFeature,
} from "@/app/supabase/supabase";
