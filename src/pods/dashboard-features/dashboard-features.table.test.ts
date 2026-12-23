import { describe, expect, it } from "vitest";
import { applyFeatureChange, filterAndSortFeatures, isAccidentalClick, normalizeFeatureName } from "./dashboard-features.table";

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

describe("normalizeFeatureName (AC-26)", () => {
  it("recorta espacios y rechaza el nombre vacío", () => {
    expect(normalizeFeatureName("  Techo solar ")).toBe("Techo solar");
    expect(normalizeFeatureName("   ")).toBeNull();
    expect(normalizeFeatureName("")).toBeNull();
  });
});

// T-15a · AC-26: el estado optimista y el confirmado de la isla aplican el mismo cambio.
describe("applyFeatureChange (AC-26)", () => {
  it("añade al final", () => {
    const result = applyFeatureChange(features, { type: "create", feature: { id: "4", name: "ABS" } });
    expect(result.map((f) => f.id)).toEqual(["1", "2", "3", "4"]);
  });

  it("cambia el nombre solo de la característica editada", () => {
    const result = applyFeatureChange(features, { type: "update", id: "3", name: "Bluetooth 5" });
    expect(result).toEqual([features[0], features[1], { id: "3", name: "Bluetooth 5" }]);
  });

  it("elimina por id sin mutar la lista de entrada", () => {
    const input = [...features];
    expect(applyFeatureChange(input, { type: "delete", id: "2" }).map((f) => f.id)).toEqual(["1", "3"]);
    expect(input).toEqual(features);
  });
});

// T-22f2: los botones de la fila se cambian de sitio al abrir y cerrar la edición.
describe("isAccidentalClick (AC-26)", () => {
  it("ignora el segundo clic de un doble clic y el que llega justo después de cambiar los botones", () => {
    expect(isAccidentalClick({ detail: 2, timeStamp: 5000 }, 0)).toBe(true);
    expect(isAccidentalClick({ detail: 1, timeStamp: 1300 }, 1000)).toBe(true);
  });

  it("acepta un clic normal y siempre los del teclado (detail 0)", () => {
    expect(isAccidentalClick({ detail: 1, timeStamp: 1600 }, 1000)).toBe(false);
    expect(isAccidentalClick({ detail: 0, timeStamp: 1001 }, 1000)).toBe(false);
  });
});
