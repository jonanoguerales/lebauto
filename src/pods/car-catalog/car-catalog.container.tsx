import { fetchCatalogCars } from "./api/car-catalog.api";
import { mapCarRowsToCatalogCars } from "./car-catalog.mappers";
import { CarCatalog } from "./car-catalog.component";

// Corre dentro del <Suspense> de la página, así que el shell sigue siendo estático (◐). Hasta T-14 se filtra en
// la isla a partir de la URL (useSearchParams), que en el SSR ya trae los filtros de la petición.
export async function CarCatalogContainer({
  searchParams,
}: Pick<PageProps<"/coches-segunda-mano">, "searchParams">) {
  // Se espera a la petición aunque no se lean aquí los filtros: el bloque queda dinámico y el HTML del servidor
  // sale ya filtrado con la query de la URL. T-14 los usará para filtrar en la consulta.
  await searchParams;
  const allRows = await fetchCatalogCars();

  return <CarCatalog allCars={mapCarRowsToCatalogCars(allRows)} />;
}
