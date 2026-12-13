import { z } from "zod";
import { featureNameSchema } from "@/core/features/feature-name";

// El nombre (recorte, vacío y 80 caracteres como el check de la tabla) vive en core/features/feature-name.ts porque
// también lo usa el diálogo de características de los vehículos (T-15c2b); aquí se reexporta para el pod.
export { FEATURE_NAME_MAX_LENGTH, featureNameSchema, parseFeatureName } from "@/core/features/feature-name";

export const featureIdSchema = z.uuid();

export const createFeatureSchema = z.object({ name: featureNameSchema });
export const updateFeatureSchema = z.object({ id: featureIdSchema, name: featureNameSchema });
