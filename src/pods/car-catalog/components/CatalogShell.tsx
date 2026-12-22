"use client";

import type { ReactNode } from "react";
import { CatalogNavigationContext, CatalogUiContext, useCatalogNavigationState, useCatalogUiState } from "../car-catalog.hooks";
import type { CatalogFacets } from "../car-catalog.vm";
import CarFilters from "./CarFilters";
import { FiltersDialog } from "./FiltersDialog";

interface CatalogShellProps {
  facets: CatalogFacets;
  total: number;
  /** Resultados renderizados en el servidor (cabecera, contador, listado y paginación) con sus islas dentro. */
  children: ReactNode;
}

// Isla raíz del catálogo: comparte con las islas de dentro la navegación por URL (una transición: `isPending` →
// skeleton del listado) y el estado de interfaz (vista y panel móvil). Lo que no depende de ellos llega como
// `children` ya renderizado en el servidor, así que no viaja como JavaScript.
export function CatalogShell({ facets, total, children }: CatalogShellProps) {
  const navigation = useCatalogNavigationState();
  const ui = useCatalogUiState();

  return (
    <CatalogNavigationContext value={navigation}>
      <CatalogUiContext value={ui}>
        <div className="container mx-auto mt-[50px] flex min-h-screen flex-col gap-8 pt-4 pb-12 md:mt-20 lg:flex-row animate-fadeInAfterLoad">
          <aside className="hidden lg:block lg:w-80 lg:min-w-80">
            <div className="sticky top-24 bg-white rounded-lg border shadow-md max-h-[calc(100vh-6rem)] overflow-y-auto custom-scrollbar">
              <CarFilters facets={facets} />
            </div>
          </aside>
          <FiltersDialog open={ui.filtersOpen} onClose={() => ui.setFiltersOpen(false)} total={total}>
            <CarFilters facets={facets} />
          </FiltersDialog>
          {children}
        </div>
      </CatalogUiContext>
    </CatalogNavigationContext>
  );
}
