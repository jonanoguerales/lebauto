import "server-only";
import { createClient } from "@/core/supabase/server";
import type { CarRow, CarRowWithRelations } from "./car-catalog.api-model";

// Consulta del catálogo con el cliente de servidor (la de fetchCars de src/app/supabase/supabase.ts). El N+1,
// los joins y el filtrado en el servidor con range() llegan en T-14.

/** Todos los coches con sus imágenes y características (base de los filtros de cliente). */
export async function fetchCatalogCars(): Promise<CarRowWithRelations[]> {
  try {
    const supabase = await createClient();
    const { data: cars, error } = await supabase.from("cars").select("*");

    if (error) {
      console.error("Error fetching cars:", error);
      return [];
    }

    return await Promise.all(
      cars.map(async (car: CarRow) => {
        const { data: carImages } = await supabase
          .from("car_images")
          .select("image_url")
          .eq("car_id", car.id);

        const { data: carFeatures } = await supabase
          .from("car_features")
          .select("feature_id")
          .eq("car_id", car.id);

        let features: string[] = [];
        if (carFeatures && carFeatures.length > 0) {
          const featureIds = carFeatures.map((cf) => cf.feature_id);
          const { data: featureDetails } = await supabase
            .from("features")
            .select("id")
            .in("id", featureIds);

          features = featureDetails?.map((f) => f.id) || [];
        }

        return { ...car, images: carImages?.map((img) => img.image_url) || [], features };
      })
    );
  } catch (error) {
    console.error("Error in fetchCatalogCars:", error);
    return [];
  }
}
