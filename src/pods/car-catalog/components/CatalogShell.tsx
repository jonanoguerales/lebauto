"use client";

import { useId, type ReactNode } from "react";
import { CatalogNavigationContext, CatalogUiContext, useCatalogNavigationState, useCatalogUiState } from "../car-catalog.hooks";
import type { CatalogFacets } from "../car-catalog.vm";
import CarFilters from "./CarFilters";
import { FiltersDialog } from "./FiltersDialog";

interface CatalogShellProps {
  facets: CatalogFacets;
  total: number;
  /** Cabecera con el `h1`: va antes que los filtros en el DOM para que los encabezados sigan su orden. */
  heading: ReactNode;
  /** Resultados renderizados en el servidor (cabecera, contador, listado y paginación) con sus islas dentro. */
  children: ReactNode;
}

// Isla raíz del catálogo: comparte con las islas de dentro la navegación por URL (una transición: `isPending` →
// skeleton del listado) y el estado de interfaz (vista y panel móvil). Lo que no depende de ellos llega como
// `children` ya renderizado en el servidor, así que no viaja como JavaScript.
export function CatalogShell({ facets, total, heading, children }: CatalogShellProps) {
  const navigation = useCatalogNavigationState();
  const ui = useCatalogUiState();
  const filtersTitleId = useId();

  return (
    <CatalogNavigationContext value={navigation}>
      <CatalogUiContext value={ui}>
        {/* En escritorio, rejilla de dos columnas: la cabecera va primero en el DOM (h1 → h2 «Filtros» → h3 de cada
            filtro) pero se pinta a la derecha, encima de los resultados, como antes. Sin fundido de entrada: el
            listado es la LCP y tiene que verse en el primer pintado, también sin JavaScript (antes, opacidad 0). */}
        <div className="container mx-auto mt-[50px] flex min-h-screen flex-col gap-8 pt-4 pb-12 md:mt-20 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
          <div className="lg:col-start-2">{heading}</div>
          <aside aria-labelledby={filtersTitleId} className="hidden lg:block lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <div className="sticky top-24 bg-white rounded-lg border shadow-md max-h-[calc(100vh-6rem)] overflow-y-auto custom-scrollbar">
              <h2 id={filtersTitleId} className="sr-only">
                Filtros
              </h2>
              <CarFilters facets={facets} />
            </div>
          </aside>
          <FiltersDialog
            open={ui.filtersOpen}
            onClose={() => ui.setFiltersOpen(false)}
            total={total}
            pending={navigation.isPending}
          >
            <CarFilters facets={facets} />
          </FiltersDialog>
          {children}
        </div>
      </CatalogUiContext>
    </CatalogNavigationContext>
  );
}
