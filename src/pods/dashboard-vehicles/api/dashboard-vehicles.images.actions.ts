"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/core/auth/require-admin";
import { CACHE_TAGS } from "@/core/cache/tags";
import { getPublicEnv } from "@/core/env.public";
import { createClient } from "@/core/supabase/server";
import { carImagesSchema, carImageUploadSchema } from "../dashboard-vehicles.schema";
import { CAR_IMAGE_BUCKET, buildCarImagePath, carImagePath, isUploadForCar } from "../dashboard-vehicles.storage";
import type { Car, CarImageUpload, VehicleActionResult } from "../dashboard-vehicles.vm";
import { fail, forbidden, invalid, reloadSaved } from "./dashboard-vehicles.action-helpers";

// Imágenes de un coche (AC-24) con el patrón de T-15b: admin (D-13) → Zod (D-12) → cliente de servidor (RLS y las
// políticas de Storage de 0003 vuelven a exigir is_admin()) → mensaje genérico (D-16) → updateTag(cars) (D-36).

const UPLOAD_FIELDS = new Set<PropertyKey>(["contentType", "size"]);

/**
 * Firma la subida de una imagen a `cars/<carId>/<uuid>.<ext>`. El token vale 2 horas para esa ruta y no sobrescribe;
 * Storage vuelve a imponer tipo y tamaño del bucket. El navegador sube el fichero directamente con el token.
 */
export async function createCarImageUploadAction(input: {
  carId: string;
  contentType: string;
  size: number;
}): Promise<VehicleActionResult<CarImageUpload>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = carImageUploadSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "upload", UPLOAD_FIELDS);

  const path = buildCarImagePath(parsed.data.carId, parsed.data.contentType, crypto.randomUUID());
  const bucket = (await createClient()).storage.from(CAR_IMAGE_BUCKET);
  const { data, error } = await bucket.createSignedUploadUrl(path);
  if (error) return fail("upload", { message: error.message });
  return { ok: true, data: { path: data.path, token: data.token, publicUrl: bucket.getPublicUrl(data.path).data.publicUrl } };
}

/**
 * Guarda las imágenes del coche tal y como quedan en el diálogo. Solo escribe lo que cambia: las que se quitaron se
 * borran y las nuevas se insertan al final, con `created_at` creciente fijado aquí (el orden de la ficha y de la
 * tabla es `created_at`; en una sola inserción todas tendrían el mismo `now()` y su orden quedaría indefinido). Las
 * que siguen conservan su fila y su orden. Las imágenes propias que se quitaron se borran después de Storage.
 */
export async function saveCarImagesAction(input: { carId: string; images: string[] }): Promise<VehicleActionResult<Car>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = carImagesSchema.safeParse(input);
  if (!parsed.success) return fail("images");
  const { carId, images } = parsed.data;

  const supabase = await createClient();
  const { data: rows, error: readError } = await supabase
    .from("car_images")
    .select("image_url, created_at")
    .eq("car_id", carId);
  if (readError) return fail("images", readError);

  // Solo las que el coche ya tenía o subidas firmadas a su carpeta: nunca de otro coche, de `temp` ni externas.
  const supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  const previous = new Set(rows.map((row) => row.image_url));
  const added = images.filter((url) => !previous.has(url));
  if (added.some((url) => !isUploadForCar(url, supabaseUrl, carId))) return fail("images");
  const removed = [...previous].filter((url) => !images.includes(url));

  // Primero se inserta: si falla, no se ha quitado nada. El reloj del servidor de Next puede ir por detrás del de
  // Postgres, así que las nuevas empiezan siempre después de la última existente.
  const last = Math.max(0, ...rows.map((row) => Date.parse(row.created_at)));
  const start = Math.max(Date.now(), last + 1);
  if (added.length > 0) {
    const { error } = await supabase.from("car_images").insert(
      added.map((image_url, i) => ({ car_id: carId, image_url, created_at: new Date(start + i).toISOString() })),
    );
    if (error) return fail("images", error);
  }
  if (removed.length > 0) {
    const { error } = await supabase.from("car_images").delete().eq("car_id", carId).in("image_url", removed);
    if (error) return failAfterWrite(added.length > 0, error);
    const paths = removed.flatMap((url) => carImagePath(url, supabaseUrl, carId) ?? []);
    const { error: storageError } = paths.length > 0
      ? await supabase.storage.from(CAR_IMAGE_BUCKET).remove(paths)
      : { error: null };
    // Si falla, las filas ya no están: se registra y el fichero queda huérfano, sin deshacer nada.
    if (storageError) console.error("No se pudieron borrar imágenes del vehículo:", storageError.message);
  }

  const result = await reloadSaved(supabase, carId, "images");
  // Las escrituras ya están confirmadas: aunque falle la relectura, se invalida la caché (D-36).
  return result.ok ? result : failAfterWrite(added.length > 0 || removed.length > 0);
}

// Fallo genérico cuando ya se escribió algo (no es atómico): la caché se invalida igualmente para que la ficha y
// el catálogo no se queden con las imágenes de antes (D-36). Al reintentar, el resultado converge.
function failAfterWrite(wrote: boolean, error?: { code?: string; message?: string }) {
  if (wrote) updateTag(CACHE_TAGS.cars);
  return fail<Car>("images", error);
}
