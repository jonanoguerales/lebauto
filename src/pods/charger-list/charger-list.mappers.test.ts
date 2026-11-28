import { describe, expect, it } from "vitest";
import type { ChargerListRow } from "./api/charger-list.api-model";
import { mapChargerRowToListItem, mapChargerRowsToListItems } from "./charger-list.mappers";

// T-09 · AC-11 (specs/001-lebauto.md): la tarjeta del listado recibe nombre, kW, conector, precio y categoría en
// un VM camelCase, sin `null` de la BD.
const row: ChargerListRow = {
  id: "ch1",
  slug: "wallbox-pulsar-plus",
  name: "Pulsar Plus",
  brand: "Wallbox",
  power_kw: 7.4,
  connector_type: "Tipo 2",
  price_eur: 699,
  installation_cost_eur: 450,
  features: ["WiFi", "Bluetooth", "App móvil"],
  description: "Cargador compacto para garaje.",
  image_url: "https://example.com/pulsar.webp",
  category: "home",
};

describe("mapChargerRowToListItem", () => {
  it("AC-11: pasa a camelCase nombre, potencia, conector, precio y categoría", () => {
    expect(mapChargerRowToListItem(row)).toEqual({
      id: "ch1",
      slug: "wallbox-pulsar-plus",
      name: "Pulsar Plus",
      brand: "Wallbox",
      powerKw: 7.4,
      connectorType: "Tipo 2",
      priceEur: 699,
      installationCostEur: 450,
      features: ["WiFi", "Bluetooth", "App móvil"],
      description: "Cargador compacto para garaje.",
      imageUrl: "https://example.com/pulsar.webp",
      category: "home",
    });
  });

  it("AC-11: las columnas nullable pasan a undefined y las características vacías a []", () => {
    const item = mapChargerRowToListItem({
      ...row,
      slug: null,
      brand: null,
      installation_cost_eur: null,
      features: null,
      description: null,
      image_url: null,
    });
    expect(item.slug).toBeUndefined();
    expect(item.brand).toBeUndefined();
    expect(item.installationCostEur).toBeUndefined();
    expect(item.description).toBeUndefined();
    expect(item.imageUrl).toBeUndefined();
    expect(item.features).toEqual([]);
    expect(Object.values(item)).not.toContain(null);
  });

  it("AC-11: no expone columnas de la BD en snake_case", () => {
    const keys = Object.keys(mapChargerRowToListItem(row));
    expect(keys.filter((key) => key.includes("_"))).toEqual([]);
  });
});

describe("mapChargerRowsToListItems", () => {
  it("AC-11: conserva el orden y el número de cargadores", () => {
    const items = mapChargerRowsToListItems([row, { ...row, id: "ch2", category: "business" }]);
    expect(items.map((item) => [item.id, item.category])).toEqual([
      ["ch1", "home"],
      ["ch2", "business"],
    ]);
  });
});
