import { Toaster } from "@/common/components/ui/sonner";
import type { CatalogCar, CatalogFacets } from "./car-catalog.vm";
import CatalogClient from "./components/CatalogClient";

export interface CarCatalogProps {
  /** Coches de la página pedida, ya filtrados y ordenados en el servidor. */
  cars: CatalogCar[];
  /** Coches que cumplen los filtros, en todas las páginas (AC-3). */
  total: number;
  page: number;
  facets: CatalogFacets;
}

// Presentación del catálogo: la interactividad (filtros, orden, vista) vive en la isla CatalogClient, que escribe
// los filtros en la URL y recibe del servidor la página ya filtrada.
export function CarCatalog(props: CarCatalogProps) {
  // El Toaster muestra el aviso de rango inválido de los filtros (carFilterRanges); ya no está en el layout raíz.
  return (
    <>
      <CatalogClient {...props} />
      <Toaster />
    </>
  );
}
