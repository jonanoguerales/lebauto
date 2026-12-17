import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import {
  HOME_ELECTRIC_VEHICLE_COLUMNS,
  type HomeChargerRow,
  type HomeElectricVehicleRow,
} from "./home.api-model";

// Datos públicos (cliente anónimo, sin cookies) cacheados: entran en el prerender y la portada sigue siendo estática
// (○). La frescura la dan las etiquetas `cars` y `chargers`, que el dashboard invalida con updateTag al escribir;
// `cacheLife("hours")` solo acota lo que tarda en verse un cambio hecho fuera del dashboard (panel de Supabase,
// scripts). Si Supabase falla se devuelve [] (la sección muestra su mensaje de «no hay») cacheado solo
// `cacheLife("minutes")`, para no congelar la portada vacía una hora. Una sola llamada a cacheLife por ejecución.

/**
 * Hasta `limit` coches eléctricos con sus imágenes, en una sola petición (imágenes embebidas en el orden en que
 * se subieron, created_at).
 */
export async function getElectricVehicles(limit = 8): Promise<HomeElectricVehicleRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS.cars); // La invalida el CRUD de vehículos del dashboard (T-15c).

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("cars")
      .select(`${HOME_ELECTRIC_VEHICLE_COLUMNS.join(", ")}, car_images(image_url)`)
      .eq("fuel", "Eléctrico")
      .order("created_at", { referencedTable: "car_images" })
      .limit(limit)
      .overrideTypes<HomeElectricVehicleRow[], { merge: false }>();

    if (error) {
      console.error("Error fetching electric vehicles:", error);
      cacheLife("minutes");
      return [];
    }
    cacheLife("hours");
    return data;
  } catch (error) {
    console.error("Error in getElectricVehicles:", error);
    cacheLife("minutes");
    return [];
  }
}

/** Todos los cargadores; la portada se queda con los 8 primeros en el mapper. */
export async function getHomeChargers(): Promise<HomeChargerRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS.chargers); // La invalida el CRUD de cargadores del dashboard (T-15b).

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("chargers")
      .select("*")
      .overrideTypes<HomeChargerRow[], { merge: false }>();
    if (error) {
      console.error("Error fetching chargers:", error);
      cacheLife("minutes");
      return [];
    }
    cacheLife("hours");
    return data || [];
  } catch (error) {
    console.error("Error in getHomeChargers:", error);
    cacheLife("minutes");
    return [];
  }
}
