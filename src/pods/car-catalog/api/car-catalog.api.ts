import "server-only";
import { createClient } from "@/core/supabase/server";
import type { CatalogUrlFilters } from "../car-catalog.vm";
import type { CarRow, CarRowWithRelations } from "./car-catalog.api-model";

// Consultas del catálogo con el cliente de servidor. Son las mismas que antes (fetchFilteredCars y
// fetchCars de src/app/supabase/supabase.ts); el N+1, los joins y la doble consulta se arreglan en T-14.

const IN_FILTERS = {
  brand: "brand",
  model: "model",
  fuel: "fuel",
  color: "color",
  location: "location",
  bodyType: "body_type",
} as const;

const RANGE_FILTERS = [
  ["minPrice", "price", "gte"],
  ["maxPrice", "price", "lte"],
  ["minYear", "year", "gte"],
  ["maxYear", "year", "lte"],
  ["minKm", "mileage", "gte"],
  ["maxKm", "mileage", "lte"],
  ["doorFrom", "doors", "gte"],
  ["doorTo", "doors", "lte"],
  ["seatFrom", "seats", "gte"],
  ["seatTo", "seats", "lte"],
] as const;

export async function fetchFilteredCars(filters: CatalogUrlFilters): Promise<CarRow[]> {
  const supabase = await createClient();
  let query = supabase.from("cars").select("*");

  for (const [key, column] of Object.entries(IN_FILTERS)) {
    const value = filters[key as keyof typeof IN_FILTERS];
    if (value !== undefined) {
      query = query.in(column, value.split(",").map((v) => v.trim()));
    }
  }
  for (const [key, column, operator] of RANGE_FILTERS) {
    const value = filters[key];
    if (value !== undefined) {
      query = query[operator](column, Number(value));
    }
  }

  const { data: cars, error } = await query;
  if (error) {
    console.error("Error fetching filtered cars:", error);
    return [];
  }
  return cars || [];
}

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
