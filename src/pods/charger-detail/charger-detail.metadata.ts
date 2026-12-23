import type { Metadata } from "next";
import { formatMeasure } from "@/common/helpers/format-measure";
import { buildPageMetadata } from "@/core/seo/metadata";
import type { ChargerDetail } from "./charger-detail.vm";

export const getChargerPath = (slug: string) => `/cargadores/${slug}`;

// Metadatos SEO de la ficha (AC-12, AC-37). Función pura: getChargerDetailMetadata (container) le pasa el VM ya cacheado.
export function buildChargerDetailMetadata(charger: ChargerDetail | null, slug: string): Metadata {
  // Sin `robots`: Next añade `noindex` a toda respuesta 404 (docs: file-conventions/not-found).
  if (!charger) {
    return {
      title: "Cargador no encontrado",
      description: "Este cargador no se encuentra disponible en nuestra base de datos.",
    };
  }

  return buildPageMetadata({
    title: `${charger.name}${charger.brand ? ` - ${charger.brand}` : ""}`,
    description:
      charger.description ||
      `Detalles del cargador ${charger.name}. Potencia: ${formatMeasure(charger.powerKw, "kW")}, Conector: ${charger.connectorType}. Disponible en Lebauto.`,
    path: getChargerPath(slug),
    image: charger.imageUrl ? { url: charger.imageUrl, alt: charger.name } : undefined,
  });
}
