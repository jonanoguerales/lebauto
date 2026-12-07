import "server-only";
import { createClient } from "@/core/supabase/server";
import { CATALOG_CAR_COLUMNS, type CatalogCarRow } from "./car-catalog.api-model";

// Una sola petición: los coches con sus imágenes embebidas (relación car_images.car_id → cars.id). Las imágenes
// salen en el orden en que se subieron (created_at), que es el que tenían antes. El filtrado en el servidor con
// range() llega en T-14b.

/** Todos los coches con sus imágenes (base de los filtros de cliente). */
export async function fetchCatalogCars(): Promise<CatalogCarRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("cars")
      .select(`${CATALOG_CAR_COLUMNS.join(", ")}, car_images(image_url)`)
      .order("created_at", { referencedTable: "car_images" })
      .overrideTypes<CatalogCarRow[], { merge: false }>();

    if (error) {
      console.error("Error fetching cars:", error);
      return [];
    }
    return data;
  } catch (error) {
    console.error("Error in fetchCatalogCars:", error);
    return [];
  }
}
