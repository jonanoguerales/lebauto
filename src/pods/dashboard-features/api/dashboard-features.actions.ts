"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/core/auth/require-admin";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createClient } from "@/core/supabase/server";
import { FEATURE_MESSAGES, type FeatureOperation } from "../dashboard-features.messages";
import { createFeatureSchema, featureIdSchema, updateFeatureSchema } from "../dashboard-features.schema";
import type { Feature, FeatureActionResult } from "../dashboard-features.vm";

// CRUD de características (AC-26). Cada acción: admin en el servidor (D-13) → Zod (D-12) → cliente de servidor
// con la sesión del usuario (RLS vuelve a exigir is_admin(), D-11) → resultado tipado con mensaje genérico (D-16)
// → updateTag. Se usa updateTag y no revalidateTag(tag, "max") porque es una Server Action y el admin tiene que
// ver su cambio en la siguiente lectura (read-your-own-writes, node_modules/next/dist/docs/…/updateTag.md).
// La etiqueta `features` la lleva la ficha del coche (getCarBySlug), que muestra los nombres del equipamiento.

const COLUMNS = "id, name";

function fail<T>(operation: FeatureOperation, error?: { code?: string; message?: string }): FeatureActionResult<T> {
  if (error) console.error(`Error en ${operation} de característica:`, error.code, error.message);
  return { ok: false, error: FEATURE_MESSAGES[operation].failed };
}

// Solo los mensajes del nombre son nuestros (en español, del esquema). Cualquier otro fallo (entrada que no es un
// objeto, `name` que no es texto, id que no es uuid) devuelve el mensaje genérico de la operación.
function invalid<T>(issues: { path: PropertyKey[]; code: string; message: string }[], operation: FeatureOperation): FeatureActionResult<T> {
  const nameIssue = issues.find((issue) => issue.path[0] === "name" && issue.code !== "invalid_type");
  return nameIssue ? { ok: false, error: nameIssue.message } : fail(operation);
}

async function denied<T>(): Promise<FeatureActionResult<T> | null> {
  const admin = await requireAdmin();
  return admin.ok ? null : { ok: false, error: FEATURE_MESSAGES.forbidden };
}

export async function createFeatureAction(input: { name: string }): Promise<FeatureActionResult<Feature>> {
  const forbidden = await denied<Feature>();
  if (forbidden) return forbidden;
  const parsed = createFeatureSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "create");

  const supabase = await createClient();
  const { data, error } = await supabase.from("features").insert({ name: parsed.data.name }).select(COLUMNS).single();
  if (error) return fail("create", error);

  updateTag(CACHE_TAGS.features);
  return { ok: true, data };
}

export async function updateFeatureAction(input: { id: string; name: string }): Promise<FeatureActionResult<Feature>> {
  const forbidden = await denied<Feature>();
  if (forbidden) return forbidden;
  const parsed = updateFeatureSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "update");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("features")
    .update({ name: parsed.data.name })
    .eq("id", parsed.data.id)
    .select(COLUMNS)
    .single();
  if (error) return fail("update", error);

  updateTag(CACHE_TAGS.features);
  return { ok: true, data };
}

export async function deleteFeatureAction(id: string): Promise<FeatureActionResult<{ id: string }>> {
  const forbidden = await denied<{ id: string }>();
  if (forbidden) return forbidden;
  const parsed = featureIdSchema.safeParse(id);
  if (!parsed.success) return fail("delete");

  const supabase = await createClient();
  // Con RLS, un borrado no permitido no da error: devuelve 0 filas. `.select("id")` lo detecta.
  const { data, error } = await supabase.from("features").delete().eq("id", parsed.data).select("id");
  if (error) return fail("delete", error);
  if (data.length === 0) return fail("delete");

  updateTag(CACHE_TAGS.features);
  return { ok: true, data: { id: parsed.data } };
}
