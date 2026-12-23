import type { Metadata } from "next";
import { formatMeasure } from "@/common/helpers/format-measure";
import { formatEuros } from "@/common/helpers/format-price";
import type { CarDetail } from "./car-detail.vm";

// Metadatos SEO de la ficha (AC-10). Función pura: getCarDetailMetadata (container) le pasa el VM ya cacheado.
export function buildCarDetailMetadata(car: CarDetail | null): Metadata {
  if (!car) {
    return {
      title: "Vehículo no encontrado",
      description: "Este vehículo no se encuentra disponible en nuestra base de datos.",
    };
  }

  return {
    title: `${car.brand} ${car.model} - Lebauto`,
    description: `Descubre el ${car.brand} ${car.model} del año ${
      car.year
    } con ${formatMeasure(car.mileage, "km")}, disponible por ${formatEuros(car.price)}.`,
    openGraph: {
      images: car.images[0] || "/placeholder.svg",
    },
  };
}
