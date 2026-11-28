import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/core/supabase/public";
import type { CarDetailRow, CarDetailRowWithRelations } from "./car-detail.api-model";

// Las mismas consultas que el antiguo fetchCarDetailsBySlug de src/app/supabase/supabase.ts. El N+1 y la fusión
// con fetchCarById llegan en T-14; generateStaticParams y cacheTag, en la Fase 4.

/**
 * Coche por slug con sus imágenes y características. Datos públicos (sin cookies) cacheados 1 minuto, como el
 * antiguo `revalidate = 60`. La página y su metadata comparten esta función, así que solo se consulta una vez.
 */
export async function getCarBySlug(slug: string): Promise<CarDetailRowWithRelations | null> {
  "use cache";
  cacheLife("minutes");

  try {
    const supabase = createPublicClient();
    const { data: car, error } = await supabase
      .from("cars")
      .select("*")
      .eq("slug", slug)
      .single<CarDetailRow>();

    if (error) {
      console.error("Error fetching car details by slug:", error);
      return null;
    }

    const { data: carImages } = await supabase
      .from("car_images")
      .select("image_url")
      .eq("car_id", car.id);

    const { data: carFeaturesRaw } = await supabase
      .from("car_features")
      .select("feature_id")
      .eq("car_id", car.id);

    let features: string[] = [];
    if (carFeaturesRaw && carFeaturesRaw.length > 0) {
      const featureIds = carFeaturesRaw.map((cf) => cf.feature_id);
      const { data: featureDetails } = await supabase
        .from("features")
        .select("name")
        .in("id", featureIds);
      features = featureDetails?.map((f) => f.name) || [];
    }

    return { ...car, images: carImages?.map((img) => img.image_url) || [], features };
  } catch (error) {
    console.error("Error in getCarBySlug:", error);
    return null;
  }
}
