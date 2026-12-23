import { describe, expect, it } from "vitest";
import type { ChargerDetailRow } from "./api/charger-detail.api-model";
import { DEFAULT_SOCIAL_IMAGE } from "@/core/seo/metadata";
import { absoluteUrl } from "@/core/seo/site";
import { buildChargerJsonLd } from "./charger-detail.json-ld";
import { mapChargerDetailRowToVm } from "./charger-detail.mappers";
import { buildChargerDetailMetadata } from "./charger-detail.metadata";

// T-09 · AC-12 (specs/001-lebauto.md): la ficha recibe descripción, características, eficiencia, dimensiones,
// peso, garantía y compatibilidad en un VM camelCase, sin `null` de la BD, y sus metadatos SEO salen del mismo VM,
// igual que el JSON-LD (T-23, AC-37).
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
  const slug = "wallbox-pulsar-plus";

  it("AC-12, AC-37: título con marca, descripción, canónica e imagen social del cargador", () => {
    expect(buildChargerDetailMetadata(charger, slug)).toMatchObject({
      title: "Pulsar Plus - Wallbox",
      description: "Cargador compacto para garaje.",
      alternates: { canonical: "/cargadores/wallbox-pulsar-plus" },
      openGraph: { images: [{ url: "https://example.com/pulsar.webp", alt: "Pulsar Plus" }] },
    });
  });

  it("AC-12, AC-37: sin marca, descripción ni imagen usa los textos y la imagen social por defecto", () => {
    const incomplete = { ...charger, brand: undefined, description: undefined, imageUrl: undefined };
    expect(buildChargerDetailMetadata(incomplete, slug)).toMatchObject({
      title: "Pulsar Plus",
      description:
        "Detalles del cargador Pulsar Plus. Potencia: 7,4 kW, Conector: Tipo 2. Disponible en Lebauto.",
      openGraph: { images: [DEFAULT_SOCIAL_IMAGE] },
    });
  });

  it("AC-12: un slug inexistente da «Cargador no encontrado», sin canónica", () => {
    expect(buildChargerDetailMetadata(null, slug)).toEqual({
      title: "Cargador no encontrado",
      description: "Este cargador no se encuentra disponible en nuestra base de datos.",
    });
  });

  it("AC-37: el JSON-LD es un producto con su precio en euros y URL absolutas", () => {
    const url = absoluteUrl("/cargadores/wallbox-pulsar-plus");
    expect(buildChargerJsonLd(charger, slug)).toMatchObject({
      "@type": "Product",
      name: "Pulsar Plus",
      url,
      brand: { name: "Wallbox" },
      weight: { value: 1.2, unitCode: "KGM" },
      offers: { "@type": "Offer", url, price: 699, priceCurrency: "EUR" },
    });
  });

  it("AC-37: lo que falta en la ficha (o vale 0) no se publica en el JSON-LD", () => {
    const incomplete = { ...charger, brand: undefined, description: undefined, imageUrl: undefined, weightKg: 0 };
    const data = JSON.parse(JSON.stringify(buildChargerJsonLd(incomplete, slug)));
    for (const key of ["brand", "description", "image", "weight"]) expect(data).not.toHaveProperty(key);
  });
});
