"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/core/auth/require-admin";
import { CACHE_TAGS } from "@/core/cache/tags";
import { getPublicEnv } from "@/core/env.public";
import { createClient } from "@/core/supabase/server";
import { VEHICLE_MESSAGES } from "../dashboard-vehicles.messages";
import { CAR_IMAGE_BUCKET, carImagePath } from "../dashboard-vehicles.storage";
import type { VehicleActionResult } from "../dashboard-vehicles.vm";

// Borrado de vehículos (AC-24) con el patrón de T-15a/b: admin en el servidor (D-13) → Zod (D-12) → cliente de
// servidor con la sesión (RLS vuelve a exigir is_admin(), D-11) → mensaje genérico (D-16) → updateTag(cars), que
// invalida ficha, portada y filtros del catálogo (D-36). El alta y la edición pasan aquí en T-15c1b.

function fail<T>(error?: { code?: string; message?: string }): VehicleActionResult<T> {
  if (error) console.error("Error en delete de vehículo:", error.code, error.message);
  return { ok: false, error: VEHICLE_MESSAGES.delete.failed };
}

/**
 * Borra el coche. `car_images`, `car_features` y `documentos` (embeddings del chatbot) tienen `on delete cascade`
 * hacia `cars` (0001_schema.sql), así que basta con borrar la fila: el antiguo deleteCar borraba a mano y apuntaba
 * a `car_documents`, una tabla que no existe. Después borra de Storage sus imágenes, solo las de su carpeta con el
 * formato exacto de la subida (las políticas de 0003 dan DELETE al admin).
 */
export async function deleteCarAction(id: string): Promise<VehicleActionResult<{ id: string }>> {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, error: VEHICLE_MESSAGES.forbidden };
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return fail();

  const supabase = await createClient();
  // Las URL de sus imágenes, antes de que el cascade borre las filas de car_images.
  const { data: images, error: imagesError } = await supabase
    .from("car_images")
    .select("image_url")
    .eq("car_id", parsed.data);
  if (imagesError) return fail(imagesError);

  // Con RLS, un borrado no permitido no da error: devuelve 0 filas.
  const { data, error } = await supabase.from("cars").delete().eq("id", parsed.data).select("id");
  if (error) return fail(error);
  if (data.length === 0) return fail();

  const supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  const paths = images.flatMap(({ image_url }) => carImagePath(image_url, supabaseUrl, parsed.data) ?? []);
  if (paths.length > 0) {
    // Si falla, el coche ya está borrado: se registra y las imágenes quedan huérfanas, sin deshacer nada.
    const { error: storageError } = await supabase.storage.from(CAR_IMAGE_BUCKET).remove(paths);
    if (storageError) console.error("No se pudieron borrar las imágenes del vehículo:", storageError.message);
  }

  updateTag(CACHE_TAGS.cars);
  return { ok: true, data: { id: parsed.data } };
}
