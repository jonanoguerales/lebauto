import type { CatalogCar, CatalogUrlFilters } from "./car-catalog.vm";
import CatalogClient from "./components/CatalogClient";

export interface CarCatalogProps {
  allCars: CatalogCar[];
  initialCars: CatalogCar[];
  filters: CatalogUrlFilters;
}

// Presentación del catálogo: la interactividad (filtros, orden, vista) vive en la isla CatalogClient.
export function CarCatalog(props: CarCatalogProps) {
  return <CatalogClient {...props} />;
}
