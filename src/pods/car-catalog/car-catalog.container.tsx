import { fetchCatalogCars, fetchFilteredCars } from "./api/car-catalog.api";
import { mapCarRowsToCatalogCars } from "./car-catalog.mappers";
import { parseCatalogSearchParams } from "./car-catalog.search-params";
import { CarCatalog } from "./car-catalog.component";

// Resuelve los `searchParams` dentro del <Suspense> de la página para que el shell siga siendo estático.
export async function CarCatalogContainer({
  searchParams,
}: Pick<PageProps<"/coches-segunda-mano">, "searchParams">) {
  const filters = parseCatalogSearchParams(await searchParams);
  const [filteredRows, allRows] = await Promise.all([
    fetchFilteredCars(filters),
    fetchCatalogCars(),
  ]);

  return (
    <CarCatalog
      allCars={mapCarRowsToCatalogCars(allRows)}
      initialCars={mapCarRowsToCatalogCars(filteredRows)}
      filters={filters}
    />
  );
}
