import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/core/supabase/public";
import type { CarRow } from "@/lib/definitions";
import type { HomeChargerRow, HomeElectricVehicleRow } from "./home.api-model";

// Las mismas consultas que el antiguo fetchElectricVehicles y que fetchChargers (src/app/supabase/supabase.ts), con el cliente
// anónimo de servidor. Datos públicos (sin cookies) cacheados 1 minuto: entran en el prerender y la portada sigue
// siendo estática (○). El N+1 de imágenes lo resuelve T-14; cacheTag llega en la Fase 4.
// Si Supabase falla se devuelve [] y la sección muestra su mensaje de «no hay», sin romper la portada.

/** Hasta `limit` coches eléctricos con las URLs de sus imágenes. */
export async function getElectricVehicles(limit = 8): Promise<HomeElectricVehicleRow[]> {
  "use cache";
  cacheLife("minutes");

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("cars")
      .select("*")
      .eq("fuel", "Eléctrico")
      .limit(limit)
      .overrideTypes<CarRow[], { merge: false }>();

    if (error) {
      console.error("Error fetching electric vehicles:", error);
      return [];
    }

    return await Promise.all(
      (data || []).map(async (car) => {
        const { data: carImages } = await supabase
          .from("car_images")
          .select("image_url")
          .eq("car_id", car.id);
        return { ...car, images: carImages ? carImages.map((img) => img.image_url) : [] };
      }),
    );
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
