import { describe, expect, it } from "vitest";
import {
  createFeatureSchema,
  FEATURE_NAME_MAX_LENGTH,
  parseFeatureName,
  updateFeatureSchema,
} from "./dashboard-features.schema";

// T-15a · AC-26 (specs/001-lebauto.md) y D-12: el nombre de una característica se valida igual en el cliente y
// en la Server Action (recortado, no vacío y como mucho 80 caracteres, como el check de la tabla).
describe("parseFeatureName (AC-26)", () => {
  it("recorta los espacios", () => {
    expect(parseFeatureName("  Techo solar ")).toEqual({ ok: true, name: "Techo solar" });
  });

  it.each(["", "   "])("rechaza el nombre vacío %j", (value) => {
    expect(parseFeatureName(value)).toEqual({ ok: false, error: "Escribe el nombre de la característica." });
  });

  it("acepta 80 caracteres y rechaza 81", () => {
    expect(parseFeatureName("a".repeat(FEATURE_NAME_MAX_LENGTH)).ok).toBe(true);
    expect(parseFeatureName("a".repeat(FEATURE_NAME_MAX_LENGTH + 1))).toEqual({
      ok: false,
      error: "El nombre no puede superar los 80 caracteres.",
    });
  });
});

describe("esquemas de las acciones (AC-26, D-12)", () => {
  const id = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";

  it("createFeatureSchema devuelve el nombre recortado", () => {
    expect(createFeatureSchema.parse({ name: " ABS " })).toEqual({ name: "ABS" });
  });

  it("updateFeatureSchema exige un id uuid", () => {
    expect(updateFeatureSchema.safeParse({ id, name: "ABS" }).success).toBe(true);
    expect(updateFeatureSchema.safeParse({ id: "1", name: "ABS" }).success).toBe(false);
  });

  it("rechaza un nombre que no es texto", () => {
    expect(createFeatureSchema.safeParse({ name: 42 }).success).toBe(false);
  });
});
