import type { Metadata } from "next";
import { SITE_NAME } from "./site";

export interface SocialImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

/** Imagen social de las páginas que no tienen una propia: recorte ligero de la foto de la portada (1200×630, el tamaño que piden las redes). */
export const DEFAULT_SOCIAL_IMAGE: SocialImage = {
  url: "/og-lebauto.jpg",
  width: 1200,
  height: 630,
  alt: "Coche eléctrico rojo conectado a un punto de carga",
};

interface PageSeo {
  title: Metadata["title"];
  description: string;
  /** Ruta canónica, sin dominio: `metadataBase` la completa. */
  path: string;
  image?: SocialImage;
}

/**
 * Metadatos de una página pública (AC-37). `openGraph` va entero porque Next sustituye el del layout, no lo fusiona
 * (docs: generate-metadata, «Merging»). Su título y descripción, y las etiquetas de Twitter, los rellena Next con los
 * de la página.
 */
export function buildPageMetadata({ title, description, path, image = DEFAULT_SOCIAL_IMAGE }: PageSeo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "es_ES", url: path, images: [image] },
  };
}
