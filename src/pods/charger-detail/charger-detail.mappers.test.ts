import { describe, expect, it } from "vitest";
import type { ChargerDetailRow } from "./api/charger-detail.api-model";
import { mapChargerDetailRowToVm } from "./charger-detail.mappers";
import { buildChargerDetailMetadata } from "./charger-detail.metadata";

// T-09 · AC-12 (specs/001-lebauto.md): la ficha recibe descripción, características, eficiencia, dimensiones,
// peso, garantía y compatibilidad en un VM camelCase, sin `null` de la BD, y sus metadatos SEO salen del mismo VM
// con el mismo texto que antes del refactor.
const chargerDetailRow: ChargerDetailRow = {
  id: "ch1",
  slug: "wallbox-pulsar-plus",
  name: "Pulsar Plus",
  brand: "Wallbox",
  power_kw: 7.4,
  connector_type: "Tipo 2",
  price_eur: 699,
  installation_cost_eur: 450,
  features: ["WiFi", "Bluetooth"],
  description: "Cargador compacto para garaje.",
  image_url: "https://example.com/pulsar.webp",
  category: "home",
  efficiency: 97,
  dimensions: "166 x 163 x 82 mm",
  weight_kg: 1.2,
  warranty_years: 3,
  compatibility_notes: "Compatible con todos los coches con conector Tipo 2.",
};

describe("mapChargerDetailRowToVm", () => {
  it("AC-12: pasa a camelCase las especificaciones, el precio y las notas", () => {
    expect(mapChargerDetailRowToVm(chargerDetailRow)).toEqual({
      name: "Pulsar Plus",
      brand: "Wallbox",
      category: "home",
      imageUrl: "https://example.com/pulsar.webp",
      description: "Cargador compacto para garaje.",
      features: ["WiFi", "Bluetooth"],
      priceEur: 699,
      installationCostEur: 450,
      powerKw: 7.4,
      connectorType: "Tipo 2",
      efficiency: 97,
      dimensions: "166 x 163 x 82 mm",
      weightKg: 1.2,
      warrantyYears: 3,
      compatibilityNotes: "Compatible con todos los coches con conector Tipo 2.",
    });
  });

  it("AC-12: las columnas nullable pasan a undefined (el componente oculta esas filas)", () => {
    const charger = mapChargerDetailRowToVm({
      ...chargerDetailRow,
      brand: null,
      installation_cost_eur: null,
      features: null,
      description: null,
      image_url: null,
      efficiency: null,
      dimensions: null,
      weight_kg: null,
      warranty_years: null,
      compatibility_notes: null,
    });
    expect(charger.features).toEqual([]);
    expect(charger.efficiency).toBeUndefined();
    expect(charger.weightKg).toBeUndefined();
    expect(charger.compatibilityNotes).toBeUndefined();
    expect(Object.values(charger)).not.toContain(null);
  });

  it("AC-12: no expone columnas de la BD en snake_case", () => {
    const keys = Object.keys(mapChargerDetailRowToVm(chargerDetailRow));
    expect(keys.filter((key) => key.includes("_"))).toEqual([]);
  });
});

describe("buildChargerDetailMetadata", () => {
  const charger = mapChargerDetailRowToVm(chargerDetailRow);

  it("AC-12: título con marca, descripción propia e imagen OG del cargador", () => {
    expect(buildChargerDetailMetadata(charger)).toEqual({
      title: "Pulsar Plus - Wallbox | Cargadores Lebauto",
      description: "Cargador compacto para garaje.",
      openGraph: {
        title: "Pulsar Plus | Cargadores Lebauto",
        description: "Cargador compacto para garaje.",
        images: ["https://example.com/pulsar.webp"],
      },
    });
  });

  it("AC-12: sin marca, descripción ni imagen usa los textos y la imagen OG por defecto", () => {
    const metadata = buildChargerDetailMetadata({
      ...charger,
      brand: undefined,
      description: undefined,
      imageUrl: undefined,
    });
    expect(metadata).toEqual({
      title: "Pulsar Plus | Cargadores Lebauto",
      description:
        "Detalles del cargador Pulsar Plus. Potencia: 7,4 kW, Conector: Tipo 2. Disponible en Lebauto.",
      openGraph: {
        title: "Pulsar Plus | Cargadores Lebauto",
        description: "Solución de carga Pulsar Plus para tu vehículo eléctrico.",
        images: ["/cargadores/cargador-opengraph.png"],
      },
    });
  });

  it("AC-12: un slug inexistente da «Cargador no encontrado»", () => {
    expect(buildChargerDetailMetadata(null)).toEqual({
      title: "Cargador no encontrado - Lebauto",
      description: "Este cargador no se encuentra disponible en nuestra base de datos.",
    });
  });
});
