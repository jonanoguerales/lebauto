"use server";

import { updateTag } from "next/cache";
import type { z } from "zod";
import { generateChargerSlug } from "@/common/helpers/slug";
import { requireAdmin } from "@/core/auth/require-admin";
import { CACHE_TAGS } from "@/core/cache/tags";
import { getPublicEnv } from "@/core/env.public";
import { createClient } from "@/core/supabase/server";
import { CHARGER_MESSAGES, type ChargerOperation } from "../dashboard-chargers.messages";
import {
  chargerIdSchema,
  chargerImageUploadSchema,
  chargerSchema,
  updateChargerSchema,
  type ChargerFormInput,
  type ChargerFormValues,
} from "../dashboard-chargers.schema";
import {
  CHARGER_IMAGE_BUCKET,
  buildChargerImagePath,
  chargerImagePath,
  isUploadForCharger,
  replacedChargerImagePath,
} from "../dashboard-chargers.storage";
import type { Charger, ChargerActionResult, ChargerImageUpload } from "../dashboard-chargers.vm";

// CRUD de cargadores (AC-25), con el patrón de T-15a: admin en el servidor (D-13) → Zod (D-12) → cliente de
// servidor con la sesión (RLS vuelve a exigir is_admin(), D-11) → resultado con mensaje genérico (D-16) →
// updateTag(chargers), que invalida listado, ficha y portada (D-36). Las imágenes de Storage se borran aquí, con el
// mismo cliente: las políticas de 0003 dan SELECT + DELETE al admin.

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Issue = z.core.$ZodIssue;

const FORM_FIELDS = new Set<PropertyKey>(Object.keys(chargerSchema.shape).filter((key) => key !== "id"));
const UPLOAD_FIELDS = new Set<PropertyKey>(["contentType", "size"]);

function fail<T>(operation: ChargerOperation, error?: { code?: string; message?: string }): ChargerActionResult<T> {
  if (error) console.error(`Error en ${operation} de cargador:`, error.code, error.message);
  return { ok: false, error: CHARGER_MESSAGES[operation].failed };
}

// Solo los mensajes de los campos del formulario son nuestros (en español). Cualquier otro fallo (entrada que no es
// un objeto, tipo incorrecto, id que no es uuid) devuelve el mensaje genérico de la operación.
function invalid<T>(issues: Issue[], operation: ChargerOperation, fields: Set<PropertyKey>): ChargerActionResult<T> {
  const issue = issues.find((i) => fields.has(i.path[0] as PropertyKey) && i.code !== "invalid_type");
  return issue ? { ok: false, error: issue.message } : fail(operation);
}

async function denied<T>(): Promise<ChargerActionResult<T> | null> {
  const admin = await requireAdmin();
  return admin.ok ? null : { ok: false, error: CHARGER_MESSAGES.forbidden };
}

// Columnas a partir de los valores validados. Los opcionales vacíos se guardan como null: con `undefined` la
// columna no se envía y quitar la imagen o la marca no se guardaba. El slug se recalcula con el nombre y la marca.
function toRow(values: ChargerFormValues, id: string) {
  return {
    name: values.name,
    brand: values.brand || null,
    power_kw: values.power_kw,
    connector_type: values.connector_type,
    price_eur: values.price_eur,
    installation_cost_eur: values.installation_cost_eur ?? null,
    features: values.features,
    description: values.description || null,
    image_url: values.image_url ?? null,
    category: values.category,
    slug: generateChargerSlug({ name: values.name, brand: values.brand || undefined, id }),
    efficiency: values.efficiency ?? null,
    dimensions: values.dimensions || null,
    weight_kg: values.weight_kg ?? null,
    warranty_years: values.warranty_years ?? null,
    compatibility_notes: values.compatibility_notes || null,
  };
}

const supabaseUrl = () => getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;

// Si falla, el cargador ya está guardado: se registra y la imagen queda huérfana (como antes), sin deshacer nada.
async function removeImage(supabase: Supabase, path: string | null) {
  if (!path) return;
  const { error } = await supabase.storage.from(CHARGER_IMAGE_BUCKET).remove([path]);
  if (error) console.error("No se pudo borrar la imagen del cargador:", error.message);
}

export async function createChargerAction(input: ChargerFormInput): Promise<ChargerActionResult<Charger>> {
  const forbidden = await denied<Charger>();
  if (forbidden) return forbidden;
  const parsed = chargerSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "create", FORM_FIELDS);
  // Un cargador nuevo solo puede llevar una imagen recién subida (chargers/temp-*) a nuestro Storage.
  if (parsed.data.image_url && !isUploadForCharger(parsed.data.image_url, supabaseUrl(), null)) return fail("create");

  const id = crypto.randomUUID();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chargers")
    .insert({ id, ...toRow(parsed.data, id) })
    .select("*")
    .single();
  if (error) return fail("create", error);

  updateTag(CACHE_TAGS.chargers);
  return { ok: true, data };
}

export async function updateChargerAction(input: ChargerFormInput & { id: string }): Promise<ChargerActionResult<Charger>> {
  const forbidden = await denied<Charger>();
  if (forbidden) return forbidden;
  const parsed = updateChargerSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "update", FORM_FIELDS);
  const { id, image_url: imageUrl } = parsed.data;

  const supabase = await createClient();
  const { data: previous, error: readError } = await supabase
    .from("chargers")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();
  if (readError || !previous) return fail("update", readError ?? undefined);
  // Se conserva la imagen que ya tenía (aunque sea de /public) o se cambia por una subida a su carpeta chargers/<id>/.
  if (imageUrl && imageUrl !== previous.image_url && !isUploadForCharger(imageUrl, supabaseUrl(), id)) {
    return fail("update");
  }

  const { data, error } = await supabase.from("chargers").update(toRow(parsed.data, id)).eq("id", id).select("*").single();
  if (error) return fail("update", error);

  await removeImage(supabase, replacedChargerImagePath(previous.image_url, data.image_url, supabaseUrl()));
  updateTag(CACHE_TAGS.chargers);
  return { ok: true, data };
}

export async function deleteChargerAction(id: string): Promise<ChargerActionResult<{ id: string }>> {
  const forbidden = await denied<{ id: string }>();
  if (forbidden) return forbidden;
  const parsed = chargerIdSchema.safeParse(id);
  if (!parsed.success) return fail("delete");

  const supabase = await createClient();
  // Con RLS, un borrado no permitido no da error: devuelve 0 filas. La fila borrada trae su imagen para borrarla.
  const { data, error } = await supabase.from("chargers").delete().eq("id", parsed.data).select("id, image_url");
  if (error) return fail("delete", error);
  if (data.length === 0) return fail("delete");

  await removeImage(supabase, chargerImagePath(data[0].image_url, supabaseUrl()));
  updateTag(CACHE_TAGS.chargers);
  return { ok: true, data: { id: parsed.data } };
}

/**
 * Firma la subida de una imagen (AC-25). Solo para admin: `createSignedUploadUrl` necesita INSERT en
 * storage.objects y la política car_images_bucket_insert_admin (0003) se lo da solo a is_admin(). El token vale
 * 2 horas para esa ruta y no sobrescribe (sin upsert). Storage vuelve a imponer tipo y tamaño del bucket.
 */
export async function createChargerImageUploadAction(input: {
  contentType: string;
  size: number;
  chargerId?: string;
}): Promise<ChargerActionResult<ChargerImageUpload>> {
  const forbidden = await denied<ChargerImageUpload>();
  if (forbidden) return forbidden;
  const parsed = chargerImageUploadSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "upload", UPLOAD_FIELDS);

  // Misma carpeta que el antiguo uploadImage: el id del cargador o `temp-<marca de tiempo>` si aún no existe.
  const folder = parsed.data.chargerId ?? `temp-${Date.now()}`;
  const path = buildChargerImagePath(folder, parsed.data.contentType, crypto.randomUUID());
  const bucket = (await createClient()).storage.from(CHARGER_IMAGE_BUCKET);
  const { data, error } = await bucket.createSignedUploadUrl(path);
  if (error) return fail("upload", { message: error.message });

  const { publicUrl } = bucket.getPublicUrl(data.path).data;
  return { ok: true, data: { path: data.path, token: data.token, publicUrl } };
}
