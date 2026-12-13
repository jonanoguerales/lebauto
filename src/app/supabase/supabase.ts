import { Car, CarRow, Feature } from "@/lib/definitions";
import { mapCarFromDB, mapCarToDB } from "@/utils/mappers";
import { generateVehicleSlug } from "@/common/helpers/slug";
import { createClient } from "@/core/supabase/browser";

export const supabaseClient = createClient();

// Características de un coche desde el navegador hasta T-15c2b. Carga, alta, edición, borrado e imágenes ya van por
// el servidor (pods/dashboard-vehicles); el documento del chatbot lo recalcula refreshCarAction.
export async function updateCar(
  id: string,
  car: Partial<Car>
): Promise<Car | null> {
  try {
    const { images, features, ...carData } = car;
    const carDataDB = mapCarToDB(carData);

    // Ambas ramas asignan la fila actualizada o salen con null.
    let updatedCarData: CarRow;

    if (Object.keys(carDataDB).length > 0) {
      const { data, error } = await supabaseClient
        .from("cars")
        .update(carDataDB)
        .eq("id", id)
        .select()
        .single(); // .single() es importante aquí

      if (error) {
        console.error("Error updating car details:", error);
        return null;
      }
      updatedCarData = data; // Asigna los datos actualizados
    } else {
      // Si no hay datos en carDataDB para actualizar, obtenemos el coche actual
      const { data: currentCarData, error: fetchError } = await supabaseClient
        .from("cars")
        .select("*")
        .eq("id", id)
        .single();
      if (fetchError || !currentCarData) {
        console.error("Error fetching current car data or car not found:", fetchError);
        return null;
      }
      updatedCarData = currentCarData;
    }
    
    // Regenerar slug si brand o model cambian y updatedCarData está definido
    if (updatedCarData && (carDataDB.brand || carDataDB.model)) {
        const slug = generateVehicleSlug({
            brand: updatedCarData.brand,
            model: updatedCarData.model,
            mileage: updatedCarData.mileage,
            year: updatedCarData.year,
            id: updatedCarData.id,
        });
        const { data: carWithNewSlug, error: slugUpdateError } = await supabaseClient
            .from("cars")
            .update({ slug })
            .eq("id", id)
            .select()
            .single();
        if (slugUpdateError) {
            console.error("Error updating slug for car:", slugUpdateError);
        } else if (carWithNewSlug) {
            updatedCarData = carWithNewSlug;
        }
    }


    if (images !== undefined) {
      await supabaseClient.from("car_images").delete().eq("car_id", id);
      if (images.length > 0) {
        const carImagesData = images.map((imageUrl) => ({ car_id: id, image_url: imageUrl }));
        const { error: imagesError } = await supabaseClient.from("car_images").insert(carImagesData);
        if (imagesError) console.error("Error updating car images:", imagesError);
      }
    }

    if (features !== undefined) {
      await supabaseClient.from("car_features").delete().eq("car_id", id);
      if (features.length > 0) {
        const carFeaturesData = features.map((featureId) => ({ car_id: id, feature_id: featureId }));
        const { error: featuresError } = await supabaseClient.from("car_features").insert(carFeaturesData);
        if (featuresError) console.error("Error updating car features:", featuresError);
      }
    }

    // Obtener las imágenes y características actuales para el objeto de retorno
    const { data: currentImages } = await supabaseClient.from("car_images").select("image_url").eq("car_id", id);
    const { data: currentCarFeaturesRaw } = await supabaseClient.from("car_features").select("feature_id").eq("car_id", id);
    
    let currentFeatureIds: string[] = [];
    if (currentCarFeaturesRaw && currentCarFeaturesRaw.length > 0) {
        const featureIds = currentCarFeaturesRaw.map(cf => cf.feature_id);
        // No es necesario volver a consultar los nombres de las características si solo almacenamos IDs.
        currentFeatureIds = featureIds;
    }
    
    const finalCarState = mapCarFromDB({
        ...updatedCarData,
        images: currentImages?.map(img => img.image_url) || [],
        features: currentFeatureIds,
    });

    return finalCarState;

  } catch (error) {
    console.error("Exception in updateCar:", error);
    return null;
  }
}

// fetchFeatures/createFeature solo los usa FeaturesManagerDialog de vehículos hasta T-15c; el CRUD de
// características del dashboard va por Server Actions (pods/dashboard-features, T-15a).
export async function fetchFeatures(): Promise<Feature[]> {
  const { data, error } = await supabaseClient.from("features").select("*");

  if (error) {
    console.error("Error fetching features:", error);
    return [];
  }

  return data || [];
}

export async function createFeature(
  feature: Omit<Feature, "id" | "created_at">
): Promise<Feature | null> {
  const { name } = feature;

  const { data, error } = await supabaseClient
    .from("features")
    .insert([{ name }])
    .select()
    .single();

  if (error) {
    console.error("Error creating feature:", error);
    return null;
  }

  return data;
}
