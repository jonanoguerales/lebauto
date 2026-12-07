import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/core/supabase/public";
import {
  HOME_ELECTRIC_VEHICLE_COLUMNS,
  type HomeChargerRow,
  type HomeElectricVehicleRow,
} from "./home.api-model";

// Las mismas consultas que el antiguo fetchElectricVehicles y que fetchChargers (src/app/supabase/supabase.ts), con el cliente
// anónimo de servidor. Datos públicos (sin cookies) cacheados 1 minuto: entran en el prerender y la portada sigue
// siendo estática (○). cacheTag llega en la Fase 4.
// Si Supabase falla se devuelve [] y la sección muestra su mensaje de «no hay», sin romper la portada.

/**
 * Hasta `limit` coches eléctricos con sus imágenes, en una sola petición (imágenes embebidas en el orden en que
 * se subieron, created_at).
 */
export async function getElectricVehicles(limit = 8): Promise<HomeElectricVehicleRow[]> {
  "use cache";
  cacheLife("minutes");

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
      return [];
    }
    return data;
  } catch (error) {
    console.error("Error in getElectricVehicles:", error);
    return [];
  }
}

/** Todos los cargadores; la portada se queda con los 8 primeros en el mapper. */
export async function getHomeChargers(): Promise<HomeChargerRow[]> {
  "use cache";
  cacheLife("minutes");

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("chargers")
      .select("*")
      .overrideTypes<HomeChargerRow[], { merge: false }>();
    if (error) {
      console.error("Error fetching chargers:", error);
      return [];
    }
    return data || [];
  } catch (error) {
    console.error("Error in getHomeChargers:", error);
    return [];
  }
}
