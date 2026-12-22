import { createContext, use, useEffect, useOptimistic, useRef, useState, useSyncExternalStore, useTransition } from "react";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { buildCatalogHref, parseCatalogUrl, type CatalogUrlState } from "./car-catalog.url";
import { withFilter, withoutFilter, type FilterRemoval } from "./car-catalog.filters";
import type { CatalogSort } from "./car-catalog.sort";
import type { CatalogView } from "./car-catalog.view";
import type { FilterKey, FiltersData } from "./car-catalog.vm";

const DESKTOP_QUERY = "(min-width: 1024px)";
const subscribeDesktop = (onChange: () => void) => {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/** `null` en el servidor y al hidratar (no hay viewport); después, si el ancho es de escritorio (≥ 1024 px). */
function useIsDesktop(): boolean | null {
  return useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP_QUERY).matches, () => null);
}

// Estado de interfaz del catálogo que comparten las islas (antes, un store de zustand solo para la vista):
// - vista del listado en escritorio: lista hasta que el usuario elige otra con el conmutador (solo visible desde
//   1024 px). Por debajo, el CSS pinta siempre la cuadrícula, así que no depende del ancho ni salta al hidratar;
//   al volver a escritorio se recupera la vista elegida, como antes;
// - panel de filtros del móvil: solo puede estar abierto por debajo de 1024 px (en escritorio está el lateral).
export interface CatalogUi {
  view: CatalogView;
  setView: (view: CatalogView) => void;
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
}

export const CatalogUiContext = createContext<CatalogUi | null>(null);

export function useCatalogUiState(): CatalogUi {
  const desktop = useIsDesktop();
  const [view, setView] = useState<CatalogView>("list");
  const [filtersOpen, setFiltersOpen] = useState(false);
  return {
    view,
    setView,
    filtersOpen: filtersOpen && desktop === false,
    setFiltersOpen,
  };
}

export function useCatalogUi(): CatalogUi {
  const ui = use(CatalogUiContext);
  if (!ui) throw new Error("useCatalogUi solo funciona dentro de CatalogShell");
  return ui;
}

// Navegación del catálogo (AC-4 a AC-8): cada cambio de filtro, orden o página hace `router.replace` dentro de una
// transición, así que el servidor devuelve la página filtrada y `isPending` permite mostrar el skeleton del listado.
// - Varios cambios en el mismo evento (marca + modelos) se acumulan sobre la última URL pedida y salen en una sola
//   navegación (una petición RSC), en una microtarea.
// - Mientras llega la respuesta, la URL que se lee es la pedida (useOptimistic): las casillas cambian al momento.
export interface CatalogNavigation {
  search: string;
  isPending: boolean;
  update: (change: (state: CatalogUrlState) => CatalogUrlState) => void;
}

export const CatalogNavigationContext = createContext<CatalogNavigation | null>(null);

export function useCatalogNavigationState(): CatalogNavigation {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setOptimisticSearch] = useOptimistic(searchParams.toString());
  // Última URL pedida y aún sin confirmar: `window.location` no cambia hasta que termina la transición.
  const requested = useRef<URL | null>(null);
  const flushScheduled = useRef(false);

  useEffect(() => {
    if (!isPending) requested.current = null;
  }, [isPending]);

  const flush = () => {
    flushScheduled.current = false;
    const target = requested.current;
    if (!target) return;
    startTransition(() => {
      setOptimisticSearch(target.searchParams.toString());
      router.replace(`${target.pathname}${target.search}` as Route, { scroll: false });
    });
  };

  const update: CatalogNavigation["update"] = (change) => {
    const base = requested.current ?? new URL(window.location.href);
    const { filters, sort, page } = change(parseCatalogUrl(base.searchParams));
    requested.current = new URL(buildCatalogHref(filters, sort, page), window.location.origin);
    if (flushScheduled.current) return;
    flushScheduled.current = true;
    queueMicrotask(flush);
  };

  return { search, isPending, update };
}

/** Filtros y orden del catálogo: se leen de la URL (única fuente de verdad) y se escriben en ella. */
export function useCatalogFilters() {
  return catalogFilters(useCatalogNavigation());
}

export function useCatalogNavigation(): CatalogNavigation {
  const navigation = use(CatalogNavigationContext);
  if (!navigation) throw new Error("useCatalogNavigation solo funciona dentro de CatalogShell");
  return navigation;
}

/** Cambiar un filtro o el orden vuelve siempre a la primera página (AC-6). */
export function catalogFilters({ search, update }: CatalogNavigation) {
  const { filters, sort } = parseCatalogUrl(new URLSearchParams(search));
  const updateFilters = (change: (filters: FiltersData) => FiltersData) =>
    update((state) => ({ filters: change(state.filters), sort: state.sort, page: 1 }));
  return {
    filters,
    sort,
    setFilter: (key: FilterKey, value: string | number) => updateFilters((f) => withFilter(f, key, value)),
    removeFilter: (key: FilterKey, value?: string) => updateFilters((f) => withoutFilter(f, key, value)),
    removeFilters: (removals: FilterRemoval[]) =>
      updateFilters((f) => removals.reduce((acc, r) => withoutFilter(acc, r.key, r.value), f)),
    clearFilters: () => updateFilters(() => ({})),
    setSort: (next: CatalogSort) => update((state) => ({ filters: state.filters, sort: next, page: 1 })),
  };
}
