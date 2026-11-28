import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useMediaQuery } from "@/common/hooks/useMediaQuery";
import { useViewStore } from "./car-catalog.store";
import { buildCatalogHref, parseCatalogUrl, type CatalogUrlState } from "./car-catalog.url";
import { withFilter, withoutFilter, type FilterRemoval } from "./car-catalog.filters";
import type { CatalogSort } from "./car-catalog.sort";
import type { FilterKey, FiltersData } from "./car-catalog.vm";

const DESKTOP_QUERY = "(min-width: 1024px)";

// Vista por defecto según el ancho: lista desde 1024 px y cuadrícula por debajo, también al redimensionar.
// El usuario puede cambiarla con el conmutador, así que la vista sigue en el store y aquí solo se sincroniza
// cuando cambia el breakpoint (sistema externo → store), igual que hacía el efecto con matchMedia de antes.
export function useResponsiveView() {
  const setView = useViewStore((state) => state.setView);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  useEffect(() => {
    setView(isDesktop ? "list" : "grid");
  }, [isDesktop, setView]);
}

// Escritura: se parte siempre de `window.location`, que `history.replaceState` actualiza al momento, para que
// varias llamadas seguidas en el mismo evento (marca + modelos) se acumulen; `useSearchParams` se pone al día
// después, en una transición. `replaceState` no pide nada al servidor (hasta T-14 se filtra en el cliente) y no
// deja una entrada de historial por cada filtro, como el `router.replace` de antes.
function updateCatalogUrl(change: (state: CatalogUrlState) => CatalogUrlState) {
  const { filters, sort } = change(parseCatalogUrl(new URLSearchParams(window.location.search)));
  window.history.replaceState(null, "", buildCatalogHref(filters, sort));
}

const updateFilters = (change: (filters: FiltersData) => FiltersData) =>
  updateCatalogUrl(({ filters, sort }) => ({ filters: change(filters), sort }));

/** Filtros y orden del catálogo: se leen de la URL (única fuente de verdad) y se escriben en ella. */
export function useCatalogFilters() {
  const { filters, sort } = parseCatalogUrl(useSearchParams());
  return {
    filters,
    sort,
    setFilter: (key: FilterKey, value: string | number) => updateFilters((f) => withFilter(f, key, value)),
    removeFilter: (key: FilterKey, value?: string) => updateFilters((f) => withoutFilter(f, key, value)),
    removeFilters: (removals: FilterRemoval[]) =>
      updateFilters((f) => removals.reduce((acc, r) => withoutFilter(acc, r.key, r.value), f)),
    clearFilters: () => updateFilters(() => ({})),
    setSort: (next: CatalogSort) => updateCatalogUrl(({ filters }) => ({ filters, sort: next })),
  };
}
