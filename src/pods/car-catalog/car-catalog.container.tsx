import { getCatalogFacets, getCatalogPage } from "./api/car-catalog.api";
import { mapCarRowsToCatalogCars, mapFacetRowsToCatalogFacets } from "./car-catalog.mappers";
import { parseCatalogUrl, toUrlSearchParams } from "./car-catalog.url";
import { CarCatalog } from "./car-catalog.component";

// Corre dentro del <Suspense> de la página, así que el shell sigue siendo estático (◐). Filtra, ordena y pagina en
// Supabase con la query de la URL (AC-4 a AC-6): el HTML del servidor ya sale con la página pedida. Las opciones
// de los filtros salen de una consulta de facetas cacheada que no depende de los filtros activos.
export async function CarCatalogContainer({
  searchParams,
}: Pick<PageProps<"/coches-segunda-mano">, "searchParams">) {
  const { filters, sort, page } = parseCatalogUrl(toUrlSearchParams(await searchParams));
  const [{ rows, total }, facetRows] = await Promise.all([
    getCatalogPage(filters, sort, page),
    getCatalogFacets(),
  ]);

  return (
    <CarCatalog
      cars={mapCarRowsToCatalogCars(rows)}
      total={total}
      page={page}
      facets={mapFacetRowsToCatalogFacets(facetRows)}
    />
  );
}
