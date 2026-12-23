import { describe, expect, it } from "vitest";
import { chargerSchema } from "./dashboard-chargers.schema";
import type { Charger } from "./dashboard-chargers.vm";
import { addTag, focusIndexAfterRemoval, getChargerFormDefaults, toChargerSaveData } from "./dashboard-chargers.form";

// T-01b.3 · AC-3 y AC-6: el diálogo de cargadores se monta de nuevo en cada apertura y rellena el
// formulario con estos valores (antes los copiaba un efecto con form.reset).
describe("getChargerFormDefaults (T-01b.3 AC-3, AC-6)", () => {
  it("AC-3: al crear, el formulario empieza con los valores por defecto", () => {
    const defaults = getChargerFormDefaults(null);
    expect(defaults).toMatchObject({ name: "", power_kw: "7,4", connector_type: "Tipo 2", price_eur: "0", category: "home", features: [] });
    expect(defaults.id).toBeUndefined();
  });

  it("AC-3: al editar, el formulario se rellena con los datos del cargador", () => {
    const charger: Charger = {
      id: "c1",
      name: "Wallbox Pro",
      brand: "Lebauto",
      power_kw: 22,
      connector_type: "CCS",
      price_eur: 899,
      installation_cost_eur: 0,
      features: ["WiFi"],
      image_url: "https://example.com/a.png",
      category: "business",
      efficiency: 95,
    };
    expect(getChargerFormDefaults(charger)).toMatchObject({
      id: "c1",
      name: "Wallbox Pro",
      brand: "Lebauto",
      power_kw: "22",
      connector_type: "CCS",
      price_eur: "899",
      installation_cost_eur: "0",
      features: ["WiFi"],
      image_url: "https://example.com/a.png",
      category: "business",
      efficiency: "95",
      weight_kg: "",
      description: undefined,
    });
    // T-22g5: los decimales salen con coma y guardar sin tocar nada no los cambia.
    const defaults = getChargerFormDefaults({ ...charger, power_kw: 7.4, price_eur: 24900.5, weight_kg: 3.25 });
    expect(defaults).toMatchObject({ power_kw: "7,4", price_eur: "24900,5", weight_kg: "3,25" });
    const saved = chargerSchema.omit({ id: true }).parse(defaults);
    expect(saved).toMatchObject({ power_kw: 7.4, price_eur: 24900.5, installation_cost_eur: 0, efficiency: 95, weight_kg: 3.25 });
  });
});

// T-12c · AC-25 (specs/001-lebauto.md): crear y editar cargadores en /dashboard/cargadores con
// `chargerSchema`; lógica pura que antes vivía dentro de ChargerFormDialog e InputTags.
describe("toChargerSaveData (T-12c AC-25)", () => {
  const data = {
    name: "Wallbox Pro",
    power_kw: 7.4,
    connector_type: "Tipo 2",
    price_eur: 699,
    category: "home" as const,
    features: ["WiFi"],
  };

  it("usa la URL de imagen resuelta y trata los textos opcionales vacíos como no informados", () => {
    const result = toChargerSaveData(
      { ...data, brand: "", description: "", dimensions: "", compatibility_notes: "", image_url: "blob:x" },
      "https://example.com/c.png",
    );
    expect(result).toEqual({
      ...data,
      image_url: "https://example.com/c.png",
      brand: undefined,
      description: undefined,
      dimensions: undefined,
      compatibility_notes: undefined,
    });
  });

  it("conserva los textos informados y permite quitar la imagen", () => {
    const result = toChargerSaveData({ ...data, brand: "Lebauto", dimensions: "20x15" }, undefined);
    expect(result.brand).toBe("Lebauto");
    expect(result.dimensions).toBe("20x15");
    expect(result.image_url).toBeUndefined();
  });
});

describe("addTag (T-12c AC-25)", () => {
  it("añade la etiqueta recortada al final", () => {
    expect(addTag(["WiFi"], "  App móvil ")).toEqual(["WiFi", "App móvil"]);
  });

  it("ignora las vacías y las repetidas devolviendo la misma lista", () => {
    const tags = ["WiFi"];
    expect(addTag(tags, "   ")).toBe(tags);
    expect(addTag(tags, " WiFi ")).toBe(tags);
  });
});

// T-22f5 · AC-36: los controles son los botones de las etiquetas que quedan y, al final, el campo de texto.
describe("focusIndexAfterRemoval (T-22f5 AC-36)", () => {
  it("pasa a la etiqueta siguiente y, al quitar la última, a la anterior", () => {
    expect(focusIndexAfterRemoval(0, 2)).toBe(0);
    expect(focusIndexAfterRemoval(1, 2)).toBe(1);
    expect(focusIndexAfterRemoval(2, 2)).toBe(1);
  });

  it("sin etiquetas, pasa al campo", () => {
    expect(focusIndexAfterRemoval(0, 0)).toBe(0);
  });
});
