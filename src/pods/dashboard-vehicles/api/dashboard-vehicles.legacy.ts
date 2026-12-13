// Lo que la isla aún hace desde el navegador con `src/app/supabase/supabase.ts`, sin duplicar consultas: imágenes y
// características de un coche (T-15c2). Carga, alta, edición y borrado ya van por el servidor.
export { createFeature, deleteImage, fetchFeatures, updateCar, uploadImage } from "@/app/supabase/supabase";
