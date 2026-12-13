import { createClient } from "@/core/supabase/browser";
import { VEHICLE_MESSAGES } from "../dashboard-vehicles.messages";
import { CAR_IMAGE_BUCKET } from "../dashboard-vehicles.storage";
import type { VehicleActionResult } from "../dashboard-vehicles.vm";
import { createCarImageUploadAction } from "./dashboard-vehicles.images.actions";

/**
 * Sube una imagen del coche y devuelve su URL pública (AC-24), como uploadChargerImage (T-15b): la Server Action
 * comprueba que es admin y firma la ruta, y el navegador sube el fichero directamente a Storage con ese token. Es el
 * único uso del cliente de navegador en el pod: la autorización es el token firmado, y así el fichero (hasta 5 MB)
 * no pasa por el servidor de Next, cuyas Server Actions limitan el cuerpo a 1 MB por defecto.
 */
export async function uploadCarImage(file: File, carId: string): Promise<VehicleActionResult<string>> {
  const signed = await createCarImageUploadAction({ carId, contentType: file.type, size: file.size });
  if (!signed.ok) return signed;

  const { path, token, publicUrl } = signed.data;
  const { error } = await createClient()
    .storage.from(CAR_IMAGE_BUCKET)
    .uploadToSignedUrl(path, token, file, { contentType: file.type });
  return error ? { ok: false, error: VEHICLE_MESSAGES.upload.failed } : { ok: true, data: publicUrl };
}
