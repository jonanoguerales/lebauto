"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/core/auth/require-admin";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createClient } from "@/core/supabase/server";
import { carFeaturesSchema, createCarFeatureSchema } from "../dashboard-vehicles.schema";
import type { Car, Feature, VehicleActionResult } from "../dashboard-vehicles.vm";
import { fail, failAfterWrite, forbidden, invalid, reloadSaved } from "./dashboard-vehicles.action-helpers";

// Características de un coche (AC-24) con el patrón de T-15a/b: admin (D-13) → Zod (D-12) → cliente de servidor
// (RLS vuelve a exigir is_admin()) → mensaje genérico (D-16) → updateTag (D-36).

/**
 * Guarda las características marcadas. Solo escribe lo que cambia: primero inserta las nuevas y después borra las
 * desmarcadas, así el coche nunca se queda sin las que conserva (el antiguo updateCar borraba todas y reinsertaba).
 * Cierra con el documento del chatbot y updateTag(cars): la ficha muestra el equipamiento.
 */
export async function saveCarFeaturesAction(input: {
  carId: string;
  featureIds: string[];
}): Promise<VehicleActionResult<Car>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = carFeaturesSchema.safeParse(input);
  if (!parsed.success) return fail("features");
  const { carId, featureIds } = parsed.data;

  const supabase = await createClient();
  const { data: rows, error: readError } = await supabase.from("car_features").select("feature_id").eq("car_id", carId);
  if (readError) return fail("features", readError);

  const previous = new Set(rows.map((row) => row.feature_id));
  const added = featureIds.filter((id) => !previous.has(id));
  const removed = [...previous].filter((id) => !featureIds.includes(id));
  if (added.length > 0) {
    const { error } = await supabase.from("car_features").insert(added.map((feature_id) => ({ car_id: carId, feature_id })));
    if (error) return fail("features", error);
  }
  if (removed.length > 0) {
    const { error } = await supabase.from("car_features").delete().eq("car_id", carId).in("feature_id", removed);
    if (error) return failAfterWrite<Car>("features", added.length > 0, error);
  }

  const result = await reloadSaved(supabase, carId, "features");
  return result.ok ? result : failAfterWrite<Car>("features", added.length > 0 || removed.length > 0);
}

/**
 * Crea una característica desde el diálogo del coche, con la misma regla de nombre que el CRUD de características.
 * Un nombre repetido choca con el unique de la tabla y devuelve el mensaje genérico. Invalida `features` (la ficha
 * muestra los nombres del equipamiento).
 */
export async function createCarFeatureAction(input: { name: string }): Promise<VehicleActionResult<Feature>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = createCarFeatureSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "featureCreate", new Set<PropertyKey>(["name"]));

  const { data, error } = await (await createClient())
    .from("features")
    .insert({ name: parsed.data.name })
    .select("id, name")
    .single();
  if (error) return fail("featureCreate", error);

  updateTag(CACHE_TAGS.features);
  return { ok: true, data };
}
