import "server-only";
import { createClient } from "@/core/supabase/server";
import { mapDashboardCarRow } from "../dashboard-vehicles.mappers";
import type { Car } from "../dashboard-vehicles.vm";
import { DASHBOARD_CAR_COLUMNS, type DashboardCarRow } from "./dashboard-vehicles.api-model";

/**
 * Coches del dashboard en una sola petición (D-17): las columnas que usan la tabla y el formulario, con las
 * imágenes y los ids de las características embebidos. Sustituye al antiguo fetchCars, que hacía 2-3 consultas
 * por coche. Orden de alta (como los añade la tabla). Cliente de servidor (D-11): lee la sesión de las cookies, así
 * que la ruta es dinámica. Devuelve null si falla para que la pantalla muestre el aviso en vez de una tabla vacía.
 */
export async function getDashboardCars(): Promise<Car[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cars")
    .select(`${DASHBOARD_CAR_COLUMNS.join(", ")}, car_images(image_url), car_features(feature_id)`)
    .order("created_at")
    .order("created_at", { referencedTable: "car_images" })
    .overrideTypes<DashboardCarRow[], { merge: false }>();
  if (error) {
    console.error("Error cargando vehículos:", error.code, error.message);
    return null;
  }
  return data.map(mapDashboardCarRow);
}
