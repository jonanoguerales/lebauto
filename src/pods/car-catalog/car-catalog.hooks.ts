import { createContext, use, useEffect, useOptimistic, useRef, useTransition } from "react";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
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
  const navigation = use(CatalogNavigationContext);
  if (!navigation) throw new Error("useCatalogFilters solo funciona dentro de CatalogClient");
  return catalogFilters(navigation);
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
