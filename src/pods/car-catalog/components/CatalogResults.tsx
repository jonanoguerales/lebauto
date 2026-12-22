"use client";

import { Fragment, type ReactNode } from "react";
import { useCatalogUi, useCatalogNavigation } from "../car-catalog.hooks";

interface CatalogResultsProps {
  /** Tarjetas (o estado vacío) ya renderizadas en el servidor para cada vista. */
  list: ReactNode;
  grid: ReactNode;
  /** Skeleton de cada vista, también de servidor (AC-8). */
  listSkeleton: ReactNode;
  gridSkeleton: ReactNode;
}

// Isla mínima del listado: elige la vista y, mientras el servidor prepara otra página (cambio de filtro u orden),
// pinta el skeleton encima del listado anterior, que conserva el alto: sin saltos mientras llega la respuesta.
export function CatalogResults({ list, grid, listSkeleton, gridSkeleton }: CatalogResultsProps) {
  const { view } = useCatalogUi();
  const { isPending } = useCatalogNavigation();
  return (
    <div className="relative">
      {/* `isolate`: las insignias de las tarjetas (z-10) se quedan debajo del skeleton. */}
      {/* Una clave por vista: al cambiarla se monta el otro listado en vez de reutilizar los enlaces de las tarjetas
          (mismo `key`), que el navegador contaría como desplazamiento de diseño. */}
      <div inert={isPending} className="isolate">
        {view === "grid" ? <Fragment key="grid">{grid}</Fragment> : <Fragment key="list">{list}</Fragment>}
      </div>
      {isPending && (
        <div aria-hidden="true" inert className="absolute inset-0 overflow-hidden bg-background animate-appear-delayed">
          {view === "grid" ? gridSkeleton : listSkeleton}
        </div>
      )}
    </div>
  );
}
