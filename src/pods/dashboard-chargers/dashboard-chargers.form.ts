import { formatDecimalInput } from "@/common/helpers/decimal-input";
import type { ChargerFormInput, ChargerFormValues } from "./dashboard-chargers.schema";
import type { Charger } from "./dashboard-chargers.vm";

/** Valores iniciales del formulario: los del cargador que se edita o los de uno nuevo. */
export function getChargerFormDefaults(charger: Charger | null): ChargerFormInput {
  if (!charger) {
    return {
      name: "",
      brand: undefined,
      power_kw: "7,4",
      connector_type: "Tipo 2",
      price_eur: "0",
      installation_cost_eur: "",
      features: [],
      description: undefined,
      image_url: undefined,
      category: "home",
      efficiency: "",
      dimensions: undefined,
      weight_kg: "",
      warranty_years: undefined,
      compatibility_notes: undefined,
    };
  }

  return {
    id: charger.id,
    name: charger.name || "",
    brand: charger.brand || undefined,
    power_kw: formatDecimalInput(charger.power_kw || 0),
    connector_type: charger.connector_type || "",
    price_eur: formatDecimalInput(charger.price_eur || 0),
    installation_cost_eur: formatDecimalInput(charger.installation_cost_eur),
    features: charger.features || [],
    description: charger.description || undefined,
    image_url: charger.image_url || undefined,
    category: charger.category || "home",
    efficiency: formatDecimalInput(charger.efficiency),
    dimensions: charger.dimensions || undefined,
    weight_kg: formatDecimalInput(charger.weight_kg),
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

/** Añade la etiqueta recortada si no está vacía ni repetida; si no cambia nada, devuelve la misma lista. */
export function addTag(tags: string[], rawTag: string): string[] {
  const tag = rawTag.trim();
  if (tag === "" || tags.includes(tag)) return tags;
  return [...tags, tag];
}

/**
 * A qué control pasa el foco al quitar la etiqueta `removed` cuando quedan `remaining`: el botón de la siguiente o, si era
 * la última, el de la anterior. El campo de texto va detrás de los botones, así que sin etiquetas es el 0.
 */
export function focusIndexAfterRemoval(removed: number, remaining: number): number {
  return Math.max(0, Math.min(removed, remaining - 1));
}
