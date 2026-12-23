import { organizationJsonLd } from "@/core/seo/organization";
import { absoluteUrl } from "@/core/seo/site";

/** Datos estructurados del servicio de compra de vehículos (AC-37), prestado por el concesionario de la portada. */
export function buildSellCarJsonLd() {
  return {
    "@type": "Service",
    name: "Servicio de compra de vehículos usados",
    description:
      "Servicio de compra de vehículos usados con tasación gratuita, gestión de documentación y pago inmediato.",
    url: absoluteUrl("/gestion-de-venta"),
    provider: organizationJsonLd(),
  };
}
