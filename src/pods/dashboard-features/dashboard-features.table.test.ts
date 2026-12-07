import { describe, expect, it } from "vitest";
import {
  filterAndSortFeatures,
  nextSort,
  normalizeFeatureName,
} from "./dashboard-features.table";

// T-12b · AC-26 (specs/001-lebauto.md): listar y crear características en /dashboard/caracteristicas
// (búsqueda y orden de la tabla, nombre de la nueva característica).
const features = [
  { id: "1", name: "Climatizador" },
  { id: "2", name: "asientos calefactados" },
  { id: "3", name: "Bluetooth" },
];

describe("filterAndSortFeatures (AC-26)", () => {
  it("sin búsqueda ni orden devuelve la lista en su orden original", () => {
    expect(filterAndSortFeatures(features, "", { field: null, direction: "asc" })).toEqual(features);
  });

  it("filtra por nombre sin distinguir mayúsculas", () => {
    const result = filterAndSortFeatures(features, "CLIMA", { field: null, direction: "asc" });
    expect(result.map((f) => f.id)).toEqual(["1"]);
  });

  it("ordena por nombre ascendente y descendente", () => {
    const asc = filterAndSortFeatures(features, "", { field: "name", direction: "asc" });
    expect(asc.map((f) => f.name)).toEqual(["asientos calefactados", "Bluetooth", "Climatizador"]);
    const desc = filterAndSortFeatures(features, "", { field: "name", direction: "desc" });
    expect(desc.map((f) => f.name)).toEqual(["Climatizador", "Bluetooth", "asientos calefactados"]);
  });

  it("no muta la lista de entrada", () => {
    const input = [...features];
    filterAndSortFeatures(input, "", { field: "name", direction: "desc" });
    expect(input).toEqual(features);
  });
});

describe("nextSort (AC-26)", () => {
  it("un campo nuevo empieza en ascendente y repetirlo alterna el sentido", () => {
    const first = nextSort({ field: null, direction: "desc" }, "name");
    expect(first).toEqual({ field: "name", direction: "asc" });
    expect(nextSort(first, "name")).toEqual({ field: "name", direction: "desc" });
    expect(nextSort({ field: "name", direction: "desc" }, "name")).toEqual({ field: "name", direction: "asc" });
  });
});

describe("normalizeFeatureName (AC-26)", () => {
  it("recorta espacios y rechaza el nombre vacío", () => {
    expect(normalizeFeatureName("  Techo solar ")).toBe("Techo solar");
    expect(normalizeFeatureName("   ")).toBeNull();
    expect(normalizeFeatureName("")).toBeNull();
  });
});
