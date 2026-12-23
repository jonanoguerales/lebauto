import { publicEnvSchema } from "@/core/env.public";

// Dirección y nombre del sitio (AC-37), en un único lugar: metadatos, canónicas, sitemap, robots y JSON-LD.

export const SITE_NAME = "Lebauto";
const DEFAULT_SITE_URL = "https://lebauto.vercel.app";

/** Origen del sitio, sin barra final. Solo valida su variable: no depende de que estén las de Supabase. */
export function getSiteUrl(): string {
  const url = publicEnvSchema.shape.NEXT_PUBLIC_SITE_URL.parse(process.env.NEXT_PUBLIC_SITE_URL);
  return new URL(url ?? DEFAULT_SITE_URL).origin;
}

/** URL absoluta de una ruta interna; una que ya es absoluta (las fotos de Storage) queda igual. */
export function absoluteUrl(path: string): string {
  return new URL(path, getSiteUrl()).href;
}
