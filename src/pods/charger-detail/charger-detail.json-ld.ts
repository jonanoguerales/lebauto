import { organizationJsonLd } from "@/core/seo/organization";
import { absoluteUrl } from "@/core/seo/site";
import { getChargerPath } from "./charger-detail.metadata";
import type { ChargerDetail } from "./charger-detail.vm";

/** Datos estructurados del cargador (AC-37): solo lo que enseña la ficha; un dato ausente (o 0) no se publica. */
export function buildChargerJsonLd(charger: ChargerDetail, slug: string) {
  const url = absoluteUrl(getChargerPath(slug));
  return {
    "@type": "Product",
    name: charger.name,
    url,
    description: charger.description || undefined,
    image: charger.imageUrl ? absoluteUrl(charger.imageUrl) : undefined,
    brand: charger.brand ? { "@type": "Brand", name: charger.brand } : undefined,
    weight: charger.weightKg ? { "@type": "QuantitativeValue", value: charger.weightKg, unitCode: "KGM" } : undefined,
    additionalProperty: [
      { "@type": "PropertyValue", name: "Potencia", value: charger.powerKw, unitCode: "KWT" },
      { "@type": "PropertyValue", name: "Tipo de conector", value: charger.connectorType },
    ],
    offers: { "@type": "Offer", url, price: charger.priceEur, priceCurrency: "EUR", seller: organizationJsonLd() },
  };
}
