import { describe, expect, it } from "vitest";
import { FEATURE_NAME_MAX_LENGTH, normalizeFeatureName, parseFeatureName } from "./feature-name";

// AC-24 y AC-26 (specs/001-lebauto.md): la misma regla de nombre en el CRUD de características y en el diálogo de
// características de un vehículo (T-15c2b), igual que el check de la tabla.
describe("nombre de característica compartido (AC-24, AC-26)", () => {
  it("recorta y trata como vacío un nombre de solo espacios", () => {
    expect(normalizeFeatureName("  Techo solar ")).toBe("Techo solar");
    expect(normalizeFeatureName("   ")).toBeNull();
    expect(parseFeatureName("   ")).toEqual({ ok: false, error: "Escribe el nombre de la característica." });
  });

  it("admite hasta 80 caracteres", () => {
    expect(parseFeatureName("a".repeat(FEATURE_NAME_MAX_LENGTH)).ok).toBe(true);
    expect(parseFeatureName("a".repeat(FEATURE_NAME_MAX_LENGTH + 1)).ok).toBe(false);
  });
});
