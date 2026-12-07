import type { ChargerFormInput, ChargerFormValues } from "./dashboard-chargers.schema";
import type { Charger } from "./dashboard-chargers.vm";

/** Valores iniciales del formulario: los del cargador que se edita o los de uno nuevo. */
export function getChargerFormDefaults(charger: Charger | null): ChargerFormInput {
  if (!charger) {
    return {
      name: "",
      brand: undefined,
      power_kw: 7.4,
      connector_type: "Tipo 2",
      price_eur: 0,
      installation_cost_eur: undefined,
      features: [],
      description: undefined,
      image_url: undefined,
      category: "home",
      efficiency: undefined,
      dimensions: undefined,
      weight_kg: undefined,
      warranty_years: undefined,
      compatibility_notes: undefined,
    };
  }

  return {
    id: charger.id,
    name: charger.name || "",
    brand: charger.brand || undefined,
    power_kw: charger.power_kw || 0,
    connector_type: charger.connector_type || "",
    price_eur: charger.price_eur || 0,
    installation_cost_eur: charger.installation_cost_eur ?? undefined,
    features: charger.features || [],
    description: charger.description || undefined,
    image_url: charger.image_url || undefined,
    category: charger.category || "home",
    efficiency: charger.efficiency ?? undefined,
    dimensions: charger.dimensions || undefined,
    weight_kg: charger.weight_kg ?? undefined,
    warranty_years: charger.warranty_years ?? undefined,
    compatibility_notes: charger.compatibility_notes || undefined,
  };
}

/** Datos listos para guardar: la URL de imagen resuelta y los textos opcionales vacíos como no informados. */
export function toChargerSaveData(data: ChargerFormValues, imageUrl: string | undefined): ChargerFormValues {
  return {
    ...data,
    image_url: imageUrl,
    brand: data.brand === "" ? undefined : data.brand,
    description: data.description === "" ? undefined : data.description,
    dimensions: data.dimensions === "" ? undefined : data.dimensions,
    compatibility_notes: data.compatibility_notes === "" ? undefined : data.compatibility_notes,
  };
}

/** La vista previa es la imagen ya guardada del cargador (no un fichero local `blob:` recién elegido). */
export function isStoredImage(previewUrl: string, storedUrl: string | undefined): boolean {
  return storedUrl === previewUrl && !previewUrl.startsWith("blob:");
}

/** Añade la etiqueta recortada si no está vacía ni repetida; si no cambia nada, devuelve la misma lista. */
export function addTag(tags: string[], rawTag: string): string[] {
  const tag = rawTag.trim();
  if (tag === "" || tags.includes(tag)) return tags;
  return [...tags, tag];
}
