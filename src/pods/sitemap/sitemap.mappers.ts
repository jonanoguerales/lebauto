import type { MetadataRoute, Route } from "next";
import { absoluteUrl } from "@/core/seo/site";
import type { SitemapRow } from "./api/sitemap.api";

const PUBLIC_PAGES: Route[] = [
  "/",
  "/coches-segunda-mano",
  "/cargadores",
  "/renting",
  "/gestion-de-venta",
  "/contacto",
];

/** Entradas del sitemap (AC-37). Solo las fichas llevan fecha: es la única de modificación que se conoce. */
export function buildSitemap(cars: SitemapRow[], chargers: SitemapRow[]): MetadataRoute.Sitemap {
  const details = (base: string, rows: SitemapRow[]) =>
    rows.map(({ slug, updated_at }) => ({ url: absoluteUrl(`${base}/${slug}`), lastModified: updated_at }));

  return [
    ...PUBLIC_PAGES.map((path) => ({ url: absoluteUrl(path) })),
    ...details("/coches-segunda-mano", cars),
    ...details("/cargadores", chargers),
  ];
}
