import "server-only";
import { updateTag } from "next/cache";
import type { z } from "zod";
import { CACHE_TAGS } from "@/core/cache/tags";
import type { createClient } from "@/core/supabase/server";
import { updateCarDocument } from "@/utils/carDocuments";
import { mapDashboardCarRow } from "../dashboard-vehicles.mappers";
import { VEHICLE_MESSAGES, type VehicleOperation } from "../dashboard-vehicles.messages";
import type { Car, VehicleActionResult } from "../dashboard-vehicles.vm";
import { DASHBOARD_CAR_SELECT, type DashboardCarRow } from "./dashboard-vehicles.api-model";

// Piezas comunes de las Server Actions de vehículos (un fichero 'use server' solo puede exportar acciones).

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const forbidden = { ok: false, error: VEHICLE_MESSAGES.forbidden } as const;

export function fail<T>(operation: VehicleOperation, error?: { code?: string; message?: string }): VehicleActionResult<T> {
  if (error) console.error(`Error en ${operation} de vehículo:`, error.code, error.message);
  return { ok: false, error: VEHICLE_MESSAGES[operation].failed };
}

// Solo los mensajes de los campos de `fields` son nuestros (en español); cualquier otro fallo, el genérico (D-16).
export function invalid<T>(
  issues: z.core.$ZodIssue[],
  operation: VehicleOperation,
  fields: Set<PropertyKey>,
): VehicleActionResult<T> {
  const issue = issues.find((i) => fields.has(i.path[0] as PropertyKey) && i.code !== "invalid_type");
  return issue ? { ok: false, error: issue.message } : fail(operation);
}

// Documento del chatbot (embeddings, AC-24), como al guardar antes: si falla, el coche ya está guardado y solo se
// registra (updateCarDocument ya registra sus fallos; aquí solo las excepciones).
async function refreshDocument(car: Car) {
  try {
    await updateCarDocument(car);
  } catch (error) {
    console.error("No se pudo actualizar el documento del vehículo:", error instanceof Error ? error.message : error);
  }
}

/**
 * Fallo genérico cuando ya se escribió algo (las escrituras no son atómicas): la caché se invalida igualmente para que
 * la ficha y el catálogo no se queden con lo de antes (D-36). Al reintentar, el resultado converge.
 */
export function failAfterWrite<T>(operation: VehicleOperation, wrote: boolean, error?: { code?: string; message?: string }) {
  if (wrote) updateTag(CACHE_TAGS.cars);
  return fail<T>(operation, error);
}

/** Tras guardar: el coche con sus relaciones, su documento recalculado y la caché de coches invalidada (D-36). */
export async function saved(row: DashboardCarRow): Promise<VehicleActionResult<Car>> {
  const car = mapDashboardCarRow(row);
  await refreshDocument(car);
  updateTag(CACHE_TAGS.cars);
  return { ok: true, data: car };
}

/** Vuelve a leer el coche con sus relaciones (imágenes en el orden de subida) y cierra el guardado con `saved`. */
export async function reloadSaved(supabase: Supabase, id: string, operation: VehicleOperation) {
  const { data, error } = await supabase
    .from("cars")
    .select(DASHBOARD_CAR_SELECT)
    .eq("id", id)
    .order("created_at", { referencedTable: "car_images" })
    .maybeSingle()
    .overrideTypes<DashboardCarRow | null, { merge: false }>();
  if (error || !data) return fail<Car>(operation, error ?? undefined);
  return saved(data);
}
