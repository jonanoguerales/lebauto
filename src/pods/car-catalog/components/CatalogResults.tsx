"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useCatalogUi, useCatalogNavigation } from "../car-catalog.hooks";
import { canonicalCatalogSearch, catalogLinkTarget } from "../car-catalog.pending";

interface CatalogResultsProps {
  /** Tarjetas (o estado vacío), renderizadas una sola vez en el servidor para las dos vistas. */
  children: ReactNode;
  /** Enlaces de página: van fuera del skeleton, así que se siguen viendo mientras carga. */
  pagination: ReactNode;
  /** Skeleton del listado, también de servidor y con la forma de cada vista según `data-view` (AC-8). */
  skeleton: ReactNode;
}

// Isla mínima del listado:
// - `data-view` lleva la vista de escritorio elegida: decide las columnas del listado y las tarjetas y el skeleton
//   cambian de forma solo con CSS (container queries), así que el HTML del servidor ya es el que se ve (lista desde
//   1024 px, cuadrícula por debajo) y no hay salto al hidratar.
// - Mientras llega otra página (filtro u orden con la transición de CatalogShell, o un enlace del listado como la
//   paginación) pinta el skeleton encima del listado anterior, que conserva el alto.
// - El listado y la paginación se vuelven a montar con cada búsqueda confirmada o cambio de vista (`key`): las tarjetas
//   que llegan son nodos nuevos y el navegador no las cuenta como desplazamiento aunque un coche cambie de sitio (antes,
//   CLS 0,3–0,43 al ordenar con respuestas lentas). El foco se devuelve al enlace de página que se pulsó.
export function CatalogResults({ children, pagination, skeleton }: CatalogResultsProps) {
  const { view } = useCatalogUi();
  const { isPending: routerPending } = useCatalogNavigation();
  const listKey = `${view} ${canonicalCatalogSearch(useSearchParams())}`;
  const [linkPending, setLinkPending] = useState(false);
  const pending = routerPending || linkPending;
  const paginationRef = useRef<HTMLDivElement>(null);
  const pressedPage = useRef<string | null>(null);

  // La espera de un enlace acaba al llegar la página pedida (o cualquier otra) y al cambiar de vista.
  const [prevListKey, setPrevListKey] = useState(listKey);
  if (listKey !== prevListKey) {
    setPrevListKey(listKey);
    setLinkPending(false);
  }

  // También acaba al salir del catálogo: Next conserva la página oculta con su estado (`<Activity>`) y, si falla la red,
  // hace una navegación completa de la que el navegador puede volver con la página tal como estaba (`persisted`).
  // El enlace pulsado también se olvida: si no, al volver el foco saltaría solo a la paginación.
  useLayoutEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setLinkPending(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      setLinkPending(false);
      pressedPage.current = null;
    };
  }, []);

  // Al montar la paginación nueva, el foco que estaba en ella se pierde: vuelve al mismo enlace o, si ya no está
  // («Página siguiente» en la última), al de la página actual. Si el usuario lo ha llevado a otro sitio, no se toca.
  useLayoutEffect(() => {
    const label = pressedPage.current;
    pressedPage.current = null;
    if (label === null || document.activeElement !== document.body) return;
    const links = [...(paginationRef.current?.querySelectorAll("a") ?? [])];
    const link = links.find((a) => a.textContent === label) ?? links.find((a) => a.ariaCurrent === "page");
    link?.focus({ preventScroll: true });
  }, [listKey]);

  // Fase de captura: se apunta antes de que `<Link>` navegue, sin cancelar nada (la navegación es la de siempre).
  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    if (!anchor) return;
    const target = catalogLinkTarget(
      event,
      { href: anchor.href, target: anchor.target, download: anchor.hasAttribute("download") },
      window.location.href
    );
    if (!target) return;
    setLinkPending(true);
    pressedPage.current = paginationRef.current?.contains(anchor) ? anchor.textContent : null;
  };

  return (
    <div data-view={view} onClickCapture={handleClickCapture}>
      <div aria-busy={pending} className="relative">
        {/* `isolate`: las insignias de las tarjetas (z-10) se quedan debajo del skeleton. */}
        <div key={listKey} inert={pending} className="isolate">
          {children}
        </div>
        {pending && (
          <div aria-hidden="true" inert className="absolute inset-0 overflow-hidden bg-background animate-appear-delayed">
            {skeleton}
          </div>
        )}
      </div>
      {/* Con un enlace de página en camino se puede elegir otra; con otro filtro u orden en camino, no: estos enlaces
          todavía son los de la búsqueda anterior. */}
      <div key={`paginacion ${listKey}`} ref={paginationRef} inert={routerPending}>
        {pagination}
      </div>
    </div>
  );
}
