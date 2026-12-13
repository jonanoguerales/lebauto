import { z } from "zod";

// Nombre de una característica del equipamiento (AC-24 y AC-26). Lo comparten el CRUD de características y el
// diálogo de características de un vehículo, que también puede crear una. Es una regla de dominio (el check de la
// tabla) y un pod no puede importar de otro, así que vive en core (lo compartido de dominio, skill pods-architecture)
// en lugar de copiarse en cada pod.

// Mismo límite que el `check (char_length(name) between 1 and 80)` de la tabla features (0001_schema.sql).
export const FEATURE_NAME_MAX_LENGTH = 80;

// Nombre listo para guardar: recortado, o `null` si queda vacío (no se crea la característica).
export function normalizeFeatureName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" ? null : trimmed;
}

// Lo validan los formularios en el cliente y las Server Actions en el servidor (D-12).
export const featureNameSchema = z
  .string()
  .transform((value) => normalizeFeatureName(value) ?? "")
  .pipe(
    z
      .string()
      .min(1, "Escribe el nombre de la característica.")
      .max(FEATURE_NAME_MAX_LENGTH, `El nombre no puede superar los ${FEATURE_NAME_MAX_LENGTH} caracteres.`),
  );

/** Nombre listo para guardar o el primer mensaje de error, para mostrarlo junto al campo. */
export function parseFeatureName(value: string): { ok: true; name: string } | { ok: false; error: string } {
  const result = featureNameSchema.safeParse(value);
  return result.success ? { ok: true, name: result.data } : { ok: false, error: result.error.issues[0].message };
}
