import { describe, expect, it } from "vitest";
import {
  filterFeaturesByName,
  toggleInList,
  toggleInSet,
  uploadPercent,
  withoutSelected,
} from "./dashboard-vehicles.selection";

// T-12d · AC-24 (specs/001-lebauto.md): gestionar las imágenes (subir, borrar, principal) y las
// características de un vehículo desde el dashboard.
describe("gestor de imágenes (AC-24)", () => {
  it("toggleInSet marca y desmarca una imagen sin mutar la selección anterior", () => {
    const empty = new Set<string>();
    const one = toggleInSet(empty, "a.jpg");
    expect([...one]).toEqual(["a.jpg"]);
    expect(empty.size).toBe(0);
    expect([...toggleInSet(one, "a.jpg")]).toEqual([]);
  });

  it("withoutSelected quita las seleccionadas y conserva el orden (la primera es la principal)", () => {
    expect(withoutSelected(["a", "b", "c", "d"], new Set(["a", "c"]))).toEqual(["b", "d"]);
    expect(withoutSelected(["a", "b"], new Set())).toEqual(["a", "b"]);
  });

  it("uploadPercent redondea el progreso y no divide entre cero", () => {
    expect(uploadPercent(1, 3)).toBe(33);
    expect(uploadPercent(2, 3)).toBe(67);
    expect(uploadPercent(3, 3)).toBe(100);
    expect(uploadPercent(0, 0)).toBe(0);
  });
});

describe("gestor de características (AC-24)", () => {
  it("toggleInList añade al final o quita la característica", () => {
    expect(toggleInList(["f1"], "f2")).toEqual(["f1", "f2"]);
    expect(toggleInList(["f1", "f2"], "f1")).toEqual(["f2"]);
  });

  it("filterFeaturesByName busca por nombre sin distinguir mayúsculas", () => {
    const features = [
      { id: "1", name: "Climatizador" },
      { id: "2", name: "Bluetooth" },
    ];
    expect(filterFeaturesByName(features, "CLIMA")).toEqual([features[0]]);
    expect(filterFeaturesByName(features, "")).toEqual(features);
  });
});
