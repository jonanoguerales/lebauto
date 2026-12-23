import type { Metadata } from "next";
import { buildPageMetadata } from "@/core/seo/metadata";
import { countActiveFilters } from "./car-catalog.filters";
import { DEFAULT_SORT } from "./car-catalog.sort";
import { buildCatalogHref, parseCatalogUrl, toUrlSearchParams } from "./car-catalog.url";

type CatalogSearchParams = Awaited<PageProps<"/coches-segunda-mano">["searchParams"]>;

/**
 * Metadatos del catálogo (AC-37): con filtros u orden, la canónica es el catálogo sin filtros (son los mismos coches);
 * cada página de la paginación es la suya y se distingue también en el título.
 */
export function buildCatalogMetadata(searchParams: CatalogSearchParams): Metadata {
  const { filters, sort, page: requested } = parseCatalogUrl(toUrlSearchParams(searchParams));
  const page = countActiveFilters(filters) > 0 || sort !== DEFAULT_SORT ? 1 : requested;

  return buildPageMetadata({
    title: `Coches de segunda mano, ocasión y km 0${page > 1 ? ` - Página ${page}` : ""}`,
    description: "Explora nuestra amplia selección de vehículos de segunda mano, de ocasión y km 0.",
    path: buildCatalogHref({}, DEFAULT_SORT, page),
  });
}
