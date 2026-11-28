import type { CatalogCar } from "./car-catalog.vm";
import CatalogClient from "./components/CatalogClient";

export interface CarCatalogProps {
  allCars: CatalogCar[];
}

// Presentación del catálogo: la interactividad (filtros, orden, vista) vive en la isla CatalogClient, que lee los
// filtros de la URL y filtra `allCars` en el cliente hasta T-14.
export function CarCatalog(props: CarCatalogProps) {
  return <CatalogClient {...props} />;
}
