import { z } from "zod";
import { normalizeFeatureName } from "./dashboard-features.table";

// Mismo límite que el `check (char_length(name) between 1 and 80)` de la tabla features (0001_schema.sql).
export const FEATURE_NAME_MAX_LENGTH = 80;

// Nombre de una característica (AC-26). Lo validan el diálogo de alta y la edición en línea en el cliente, y las
// Server Actions en el servidor (D-12). El recorte lo hace normalizeFeatureName, que devuelve null si queda vacío.
export const featureNameSchema = z
  .string()
  .transform((value) => normalizeFeatureName(value) ?? "")
  .pipe(
    z
      .string()
      .min(1, "Escribe el nombre de la característica.")
      .max(FEATURE_NAME_MAX_LENGTH, `El nombre no puede superar los ${FEATURE_NAME_MAX_LENGTH} caracteres.`),
  );

export const featureIdSchema = z.uuid();

export const createFeatureSchema = z.object({ name: featureNameSchema });
export const updateFeatureSchema = z.object({ id: featureIdSchema, name: featureNameSchema });

/** Nombre listo para guardar o el primer mensaje de error, para mostrarlo junto al campo. */
export function parseFeatureName(value: string): { ok: true; name: string } | { ok: false; error: string } {
  const result = featureNameSchema.safeParse(value);
  return result.success ? { ok: true, name: result.data } : { ok: false, error: result.error.issues[0].message };
}
