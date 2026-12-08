// Lo que la isla aún hace desde el navegador con `src/app/supabase/supabase.ts`, sin duplicar consultas:
// alta y edición (T-15c1b), imágenes y características de un coche (T-15c2). La carga y el borrado ya van por el
// servidor (dashboard-vehicles.api.ts y dashboard-vehicles.actions.ts).
export {
  createCar,
  createFeature,
  deleteImage,
  fetchFeatures,
  updateCar,
  uploadImage,
} from "@/app/supabase/supabase";
