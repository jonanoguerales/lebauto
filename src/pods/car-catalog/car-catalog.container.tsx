import { getCatalogFacets, getCatalogPage } from "./api/car-catalog.api";
import { mapCarRowsToCatalogCars, mapFacetRowsToCatalogFacets } from "./car-catalog.mappers";
import { parseCatalogUrl, toUrlSearchParams } from "./car-catalog.url";
import { CarCatalog } from "./car-catalog.component";

// Lee la query de la URL fuera de `<Suspense>`: la página espera a los datos y el HTML ya sale con el listado pedido
// (AC-8). Filtra, ordena y pagina en Supabase (AC-4 a AC-6) con una consulta cacheada por filtros, orden y página;
// las opciones de los filtros salen de otra consulta cacheada que no depende de los filtros activos.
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
      filters={filters}
      sort={sort}
      facets={mapFacetRowsToCatalogFacets(facetRows)}
    />
  );
}
