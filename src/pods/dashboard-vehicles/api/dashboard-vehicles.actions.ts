"use server";

import { updateTag } from "next/cache";
import type { z } from "zod";
import { generateVehicleSlug } from "@/common/helpers/slug";
import { requireAdmin } from "@/core/auth/require-admin";
import { CACHE_TAGS } from "@/core/cache/tags";
import { getPublicEnv } from "@/core/env.public";
import { createClient } from "@/core/supabase/server";
import { updateCarDocument } from "@/utils/carDocuments";
import { mapDashboardCarRow } from "../dashboard-vehicles.mappers";
import { VEHICLE_MESSAGES, type VehicleOperation } from "../dashboard-vehicles.messages";
import {
  updateVehicleSchema,
  vehicleIdSchema,
  vehicleSchema,
  type VehicleFormInput,
  type VehicleFormValues,
} from "../dashboard-vehicles.schema";
import { CAR_IMAGE_BUCKET, carImagePath } from "../dashboard-vehicles.storage";
import type { Car, VehicleActionResult } from "../dashboard-vehicles.vm";
import { DASHBOARD_CAR_SELECT, type DashboardCarRow } from "./dashboard-vehicles.api-model";

// CRUD de vehículos (AC-24) con el patrón de T-15a/b: admin en el servidor (D-13) → Zod (D-12) → cliente de
// servidor con la sesión (RLS vuelve a exigir is_admin(), D-11) → mensaje genérico (D-16) → updateTag(cars), que
// invalida ficha, portada y filtros del catálogo (D-36). Alta y edición solo escriben columnas de `cars`.

const FORM_FIELDS = new Set<PropertyKey>(Object.keys(vehicleSchema.shape));

function fail<T>(operation: VehicleOperation, error?: { code?: string; message?: string }): VehicleActionResult<T> {
  if (error) console.error(`Error en ${operation} de vehículo:`, error.code, error.message);
  return { ok: false, error: VEHICLE_MESSAGES[operation].failed };
}

// Solo los mensajes de los campos del formulario son nuestros (en español); cualquier otro fallo, el genérico.
function invalid<T>(issues: z.core.$ZodIssue[], operation: VehicleOperation): VehicleActionResult<T> {
  const issue = issues.find((i) => FORM_FIELDS.has(i.path[0] as PropertyKey) && i.code !== "invalid_type");
  return issue ? { ok: false, error: issue.message } : fail(operation);
}

const forbidden = { ok: false, error: VEHICLE_MESSAGES.forbidden } as const;

// Columnas de `cars` a partir de los valores validados. Los opcionales vacíos van a null (las columnas con
// default '' reciben ''), y el slug se recalcula en cada guardado, como hacían createCar y updateCar.
function toRow(values: VehicleFormValues, id: string) {
  return {
    brand: values.brand,
    model: values.model,
    variant: values.variant || null,
    condition: values.condition,
    price: values.price,
    location: values.location || null,
    year: values.year,
    mileage: values.mileage,
    body_type: values.body_type ?? "",
    fuel: values.fuel,
    transmission: values.transmission ?? "",
    environmental_tag: values.environmental_tag ?? "",
    drivetrain: values.drivetrain || null,
    power: values.power ?? null,
    engine_displacement: values.engine_displacement ?? null,
    color: values.color,
    doors: values.doors,
    seats: values.seats,
    electric_range: values.electric_range ?? null,
    battery_capacity: values.battery_capacity ?? null,
    charging_time: values.charging_time ?? null,
    fast_charge: values.fast_charge ?? false,
    charging_port: values.charging_port || null,
    iva_deductible: values.iva_deductible ?? false,
    monthly_price: values.monthly_price ?? null,
    finance_price: values.finance_price ?? null,
    description: values.description || null,
    slug: generateVehicleSlug({ ...values, id }),
  };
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

async function saved(row: DashboardCarRow): Promise<VehicleActionResult<Car>> {
  const car = mapDashboardCarRow(row);
  await refreshDocument(car);
  updateTag(CACHE_TAGS.cars);
  return { ok: true, data: car };
}

export async function createCarAction(input: VehicleFormInput): Promise<VehicleActionResult<Car>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = vehicleSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "create");

  // El id se genera aquí para insertar el coche con su slug en una sola escritura.
  const id = crypto.randomUUID();
  const { data, error } = await (await createClient())
    .from("cars")
    .insert({ id, ...toRow(parsed.data, id) })
    .select(DASHBOARD_CAR_SELECT)
    .single()
    .overrideTypes<DashboardCarRow, { merge: false }>();
  if (error) return fail("create", error);
  return saved(data);
}

export async function updateCarAction(input: VehicleFormInput & { id: string }): Promise<VehicleActionResult<Car>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = updateVehicleSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues, "update");

  const { id, ...values } = parsed.data;
  // Con RLS, una edición no permitida no da error: devuelve 0 filas.
  const { data, error } = await (await createClient())
    .from("cars")
    .update(toRow(values, id))
    .eq("id", id)
    .select(DASHBOARD_CAR_SELECT)
    .order("created_at", { referencedTable: "car_images" })
    .overrideTypes<DashboardCarRow[], { merge: false }>();
  if (error) return fail("update", error);
  if (data.length === 0) return fail("update");
  return saved(data[0]);
}

/**
 * Tras cambiar imágenes o características desde sus diálogos (todavía en el navegador, T-15c2): recalcula el
 * documento del chatbot, que antes recalculaba updateCar, e invalida la caché de coches.
 */
export async function refreshCarAction(id: string): Promise<VehicleActionResult<{ id: string }>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = vehicleIdSchema.safeParse(id);
  if (!parsed.success) return fail("update");

  const { data, error } = await (await createClient())
    .from("cars")
    .select(DASHBOARD_CAR_SELECT)
    .eq("id", parsed.data)
    .maybeSingle()
    .overrideTypes<DashboardCarRow | null, { merge: false }>();
  if (error || !data) return fail("update", error ?? undefined);
  await saved(data);
  return { ok: true, data: { id: parsed.data } };
}

/**
 * Borra el coche. `car_images`, `car_features` y `documentos` (embeddings del chatbot) tienen `on delete cascade`
 * hacia `cars` (0001_schema.sql), así que basta con borrar la fila: el antiguo deleteCar borraba a mano y apuntaba
 * a `car_documents`, una tabla que no existe. Después borra de Storage sus imágenes, solo las de su carpeta con el
 * formato exacto de la subida (las políticas de 0003 dan DELETE al admin).
 */
export async function deleteCarAction(id: string): Promise<VehicleActionResult<{ id: string }>> {
  if (!(await requireAdmin()).ok) return forbidden;
  const parsed = vehicleIdSchema.safeParse(id);
  if (!parsed.success) return fail("delete");

  const supabase = await createClient();
  // Las URL de sus imágenes, antes de que el cascade borre las filas de car_images.
  const { data: images, error: imagesError } = await supabase
    .from("car_images")
    .select("image_url")
    .eq("car_id", parsed.data);
  if (imagesError) return fail("delete", imagesError);

  // Con RLS, un borrado no permitido no da error: devuelve 0 filas.
  const { data, error } = await supabase.from("cars").delete().eq("id", parsed.data).select("id");
  if (error) return fail("delete", error);
  if (data.length === 0) return fail("delete");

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
