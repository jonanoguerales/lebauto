import { organizationJsonLd } from "@/core/seo/organization";
import { absoluteUrl } from "@/core/seo/site";
import { getCarName, getCarPath } from "./car-contact.vm";
import type { CarDetail } from "./car-detail.vm";

// Estados que cambian la disponibilidad; con cualquier otro (Seminuevo, Ocasión, KM0) el coche está a la venta.
const AVAILABILITY: Record<string, string> = { Reservado: "Reserved", Vendido: "SoldOut" };

/** Datos estructurados del coche (AC-37): solo lo que enseña la ficha, con el precio al contado. */
export function buildCarJsonLd(car: CarDetail, slug: string) {
  const url = absoluteUrl(getCarPath(slug));
  return {
    "@type": "Car",
    name: getCarName(car),
    url,
    description: car.description,
    image: car.images.length > 0 ? car.images.map(absoluteUrl) : undefined,
    brand: { "@type": "Brand", name: car.brand },
    model: car.model,
    vehicleConfiguration: car.variant,
    vehicleModelDate: String(car.year),
    mileageFromOdometer: { "@type": "QuantitativeValue", value: car.mileage, unitCode: "KMT" },
    fuelType: car.fuel || undefined,
    vehicleTransmission: car.transmission || undefined,
    color: car.color || undefined,
    offers: {
      "@type": "Offer",
      url,
      price: car.price,
      priceCurrency: "EUR",
      // Todo el stock está matriculado, también los km 0.
      itemCondition: "https://schema.org/UsedCondition",
      availability: `https://schema.org/${AVAILABILITY[car.condition] ?? "InStock"}`,
      seller: organizationJsonLd(),
    },
  };
}
