// Lo que la isla aún hace desde el navegador con `src/app/supabase/supabase.ts`, sin duplicar consultas: las
// características de un coche (T-15c2b). Carga, alta, edición, borrado e imágenes ya van por el servidor.
export { createFeature, fetchFeatures, updateCar } from "@/app/supabase/supabase";
