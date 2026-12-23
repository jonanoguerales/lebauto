import type { Metadata } from "next";
import { formatMeasure } from "@/common/helpers/format-measure";
import type { ChargerDetail } from "./charger-detail.vm";

// Metadatos SEO de la ficha (AC-12). Función pura: getChargerDetailMetadata (container) le pasa el VM ya cacheado.
export function buildChargerDetailMetadata(charger: ChargerDetail | null): Metadata {
  if (!charger) {
    return {
      title: "Cargador no encontrado - Lebauto",
      description: "Este cargador no se encuentra disponible en nuestra base de datos.",
    };
  }

  return {
    title: `${charger.name}${charger.brand ? ` - ${charger.brand}` : ""} | Cargadores Lebauto`,
    description:
      charger.description ||
      `Detalles del cargador ${charger.name}. Potencia: ${formatMeasure(charger.powerKw, "kW")}, Conector: ${charger.connectorType}. Disponible en Lebauto.`,
    openGraph: {
      title: `${charger.name} | Cargadores Lebauto`,
      description: charger.description || `Solución de carga ${charger.name} para tu vehículo eléctrico.`,
      images: charger.imageUrl ? [charger.imageUrl] : ["/cargadores/cargador-opengraph.png"],
    },
  };
}
