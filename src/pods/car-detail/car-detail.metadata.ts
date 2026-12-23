import type { Metadata } from "next";
import { formatMeasure } from "@/common/helpers/format-measure";
import { formatEuros } from "@/common/helpers/format-price";
import { buildPageMetadata } from "@/core/seo/metadata";
import { getCarName, getCarPath } from "./car-contact.vm";
import type { CarDetail } from "./car-detail.vm";

// Metadatos SEO de la ficha (AC-10, AC-37). Función pura: getCarDetailMetadata (container) le pasa el VM ya cacheado.
export function buildCarDetailMetadata(car: CarDetail | null, slug: string): Metadata {
  // Sin `robots`: Next añade `noindex` a toda respuesta 404 (docs: file-conventions/not-found).
  if (!car) {
    return {
      title: "Vehículo no encontrado",
      description: "Este vehículo no se encuentra disponible en nuestra base de datos.",
    };
  }

  const name = getCarName(car);
  return buildPageMetadata({
    // Con versión y año: puede haber varios coches del mismo modelo.
    title: `${name} ${car.year}`,
    description: `Descubre el ${name} del año ${car.year} con ${formatMeasure(car.mileage, "km")}, disponible por ${formatEuros(car.price)}.`,
    path: getCarPath(slug),
    // Sin foto queda la imagen por defecto: las redes no muestran el SVG del marcador de posición.
    image: car.images[0] ? { url: car.images[0], alt: `${name} de ${car.year}` } : undefined,
  });
}
