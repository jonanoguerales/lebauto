"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useCatalogUi, useCatalogNavigation } from "../car-catalog.hooks";
import { canonicalCatalogSearch, catalogLinkTarget } from "../car-catalog.pending";

interface CatalogResultsProps {
  /** Tarjetas (o estado vacío) y paginación, renderizadas una sola vez en el servidor para las dos vistas. */
  children: ReactNode;
  /** Skeleton del listado, también de servidor y con la forma de cada vista según `data-view` (AC-8). */
  skeleton: ReactNode;
}

// Isla mínima del listado:
// - `data-view` lleva la vista de escritorio elegida: decide las columnas del listado y las tarjetas y el skeleton
//   cambian de forma solo con CSS (container queries), así que el HTML del servidor ya es el que se ve (lista desde
//   1024 px, cuadrícula por debajo) y no hay salto al hidratar.
// - Mientras llega otra página (filtro u orden con la transición de CatalogShell, o un enlace del listado como la
//   paginación) pinta el skeleton encima del listado anterior, que conserva el alto.
// - El listado se vuelve a montar con cada búsqueda confirmada o cambio de vista (`key`): las tarjetas que llegan son
//   nodos nuevos y el navegador no las cuenta como desplazamiento aunque un coche cambie de sitio (antes, CLS 0,3–0,43
//   al ordenar con respuestas lentas).
export function CatalogResults({ children, skeleton }: CatalogResultsProps) {
  const { view } = useCatalogUi();
  const { isPending } = useCatalogNavigation();
  const search = canonicalCatalogSearch(useSearchParams());
  return (
    <div data-view={view} className="relative">
      <ResultsFrame key={`${view} ${search}`} routerPending={isPending} skeleton={skeleton}>
        {children}
      </ResultsFrame>
    </div>
  );
}

interface ResultsFrameProps extends CatalogResultsProps {
  routerPending: boolean;
}

// Al cambiar la búsqueda se monta de nuevo (key), así que `linkPending` vuelve a `false` solo cuando llega la página
// pedida (o cualquier otra, p. ej. con «atrás»), sin efectos que lo reinicien.
function ResultsFrame({ children, skeleton, routerPending }: ResultsFrameProps) {
  const [linkPending, setLinkPending] = useState(false);
  const pending = routerPending || linkPending;

  // Fase de captura: se apunta antes de que `<Link>` navegue, sin cancelar nada (la navegación es la de siempre).
  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    if (!anchor) return;
    const target = catalogLinkTarget(
      event,
      { href: anchor.href, target: anchor.target, download: anchor.hasAttribute("download") },
      window.location.href
    );
    if (target) setLinkPending(true);
  };

  return (
    <>
      {/* `isolate`: las insignias de las tarjetas (z-10) se quedan debajo del skeleton. */}
      <div inert={pending} className="isolate" onClickCapture={handleClickCapture}>
        {children}
      </div>
      {pending && (
        <div aria-hidden="true" inert className="absolute inset-0 overflow-hidden bg-background animate-appear-delayed">
          {skeleton}
        </div>
      )}
    </>
  );
}
