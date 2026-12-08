import { describe, expect, it } from "vitest";
import { CAR_DETAIL_FEATURES_ORDER } from "./car-detail.api-model";

// T-14c · AC-9 (specs/001-lebauto.md): el equipamiento de la ficha sale agrupado por tipo, en el orden fijo de
// `features.position`, y el nombre solo desempata.
describe("AC-9 · orden del equipamiento en la consulta de la ficha", () => {
  it("ordena por features.position y desempata por nombre", () => {
    expect(CAR_DETAIL_FEATURES_ORDER).toEqual(["position", "name"]);
  });
});
