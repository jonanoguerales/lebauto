import { createClient } from "@/core/supabase/browser";
import { CHARGER_MESSAGES } from "../dashboard-chargers.messages";
import { CHARGER_IMAGE_BUCKET } from "../dashboard-chargers.storage";
import type { ChargerActionResult } from "../dashboard-chargers.vm";
import { createChargerImageUploadAction } from "./dashboard-chargers.actions";

/**
 * Sube la imagen de un cargador y devuelve su URL pública (AC-25). La Server Action comprueba que es admin y
 * firma la ruta; el navegador sube el fichero directamente a Storage con ese token. Es el único uso del cliente de
 * navegador en el pod y está justificado: la autorización es el token firmado (no la sesión ni la RLS del
 * navegador), y así el fichero (hasta 5 MB) no pasa por el servidor de Next, cuyas Server Actions limitan el
 * cuerpo a 1 MB por defecto.
 */
export async function uploadChargerImage(file: File, chargerId?: string): Promise<ChargerActionResult<string>> {
  const signed = await createChargerImageUploadAction({ contentType: file.type, size: file.size, chargerId });
  if (!signed.ok) return signed;

  const { path, token, publicUrl } = signed.data;
  const { error } = await createClient()
    .storage.from(CHARGER_IMAGE_BUCKET)
    .uploadToSignedUrl(path, token, file, { contentType: file.type });
  return error ? { ok: false, error: CHARGER_MESSAGES.upload.failed } : { ok: true, data: publicUrl };
}
