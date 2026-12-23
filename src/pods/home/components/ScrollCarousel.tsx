"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { cn } from "@/common/helpers/cn";
import { useMediaQuery } from "@/common/hooks/useMediaQuery";
import { nearestSlideIndex, targetSlideIndex, type CarouselDirection } from "../home.carousel";

export interface ScrollCarouselItem {
  id: string | number;
  /** Tarjeta ya renderizada en el servidor (CarCardGrid, ChargerCard o la de un centro). */
  content: ReactNode;
}

interface ScrollCarouselProps {
  label: string;
  items: ScrollCarouselItem[];
  /** Ancho de cada diapositiva por breakpoint (`basis-*`). */
  slideClassName: string;
  /** Clases de las flechas (cada sección decide desde qué ancho se ven). */
  arrowsClassName?: string;
  /** Clases extra del track (p. ej. estrecharlo para que las flechas queden fuera de las tarjetas). */
  trackClassName?: string;
  /** Desde 1024 px, cuadrícula con las 4 primeras tarjetas en lugar de carrusel. Lo decide el CSS, no JS. */
  desktopGrid?: boolean;
}

/** Por debajo del breakpoint `lg` de Tailwind (misma unidad). */
const BELOW_DESKTOP = "(width < 64rem)";
const EDGE_TOLERANCE = 2;
/** Sin JavaScript las flechas y los puntos no hacen nada: se ocultan y queda el scroll nativo. */
const HIDE_WITHOUT_JS = "[@media(scripting:none)]:hidden!";

// Carrusel con scroll horizontal nativo y scroll-snap (patrón `carousel` de Modern Web Guidance): sin JavaScript se
// desliza con el dedo, la rueda o el teclado, y el HTML del servidor ya trae la cuadrícula de escritorio, así que al
// hidratar no cambia nada. El script solo añade las flechas, los puntos y el anuncio de la diapositiva.
export function ScrollCarousel({
  label,
  items,
  slideClassName,
  arrowsClassName,
  trackClassName,
  desktopGrid,
}: ScrollCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const count = items.length;
  // Como cuadrícula no es un carrusel: es una lista con las tarjetas a la vista (las demás están en «Ver todos»). En el
  // servidor no se sabe el ancho, así que `desktopGrid` sale como lista y pasa a carrusel al hidratar por debajo de `lg`.
  const belowDesktop = useMediaQuery(BELOW_DESKTOP);
  const isCarousel = !desktopGrid || belowDesktop;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let settled = 0;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const supportsScrollEnd = "onscrollend" in window;

    const settle = () => {
      pendingRef.current = null;
      const index = readPosition(track).current;
      setCurrent(index);
      // Solo se anuncia cuando el usuario cambia de diapositiva (la carga inicial queda en silencio).
      if (index !== settled) {
        settled = index;
        setAnnouncement(`Diapositiva ${index + 1} de ${track.children.length}`);
      }
    };
    const onScroll = () => {
      if (!supportsScrollEnd) {
        clearTimeout(timer);
        timer = setTimeout(settle, 120);
      }
      // Mientras va hacia un destino pedido con los botones, el punto activo ya es ese destino.
      if (pendingRef.current !== null || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setCurrent(readPosition(track).current);
      });
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) track.addEventListener("scrollend", settle);
    return () => {
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", settle);
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const left = Math.min(slideOffsets(track)[index] ?? 0, maxScroll(track));
    setCurrent(index);
    if (Math.abs(left - track.scrollLeft) < 1) return;
    pendingRef.current = index;
    // Sin `behavior`: el CSS decide (scroll suave solo con prefers-reduced-motion: no-preference).
    track.scrollTo({ left });
  };

  const step = (direction: CarouselDirection) => {
    const track = trackRef.current;
    if (!track) return;
    // Los clics seguidos se encadenan sobre el destino pendiente, no sobre la posición a medio camino.
    const pending = pendingRef.current;
    const from = pending ?? readPosition(track).current;
    const left = pending === null ? track.scrollLeft : Math.min(slideOffsets(track)[pending], maxScroll(track));
    goTo(targetSlideIndex(from, direction, count, edgesAt(left, maxScroll(track))));
  };

  return (
    <section aria-roledescription={isCarousel ? "carrusel" : undefined} aria-label={label}>
      <div className="relative">
        {count > 1 && (
          <div
            className={cn(
              "pointer-events-none absolute inset-x-2 top-1/2 z-10 flex -translate-y-1/2 justify-between",
              arrowsClassName,
              desktopGrid && "lg:hidden",
              HIDE_WITHOUT_JS,
            )}
          >
            <ArrowButton direction="previous" onClick={() => step("previous")} />
            <ArrowButton direction="next" onClick={() => step("next")} />
          </div>
        )}
        <div
          ref={trackRef}
          role={isCarousel ? "group" : "list"}
          aria-label={isCarousel ? "Diapositivas" : undefined}
          tabIndex={isCarousel ? 0 : undefined}
          className={cn(
            "relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3 touch-manipulation",
            "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:scroll-smooth",
            desktopGrid && "lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0",
            trackClassName,
          )}
        >
          {items.map((item, index) => (
            <div
              key={item.id}
              role={isCarousel ? "group" : "listitem"}
              aria-roledescription={isCarousel ? "diapositiva" : undefined}
              aria-label={isCarousel ? `${index + 1} de ${count}` : undefined}
              className={cn("shrink-0 snap-start *:h-full", slideClassName, desktopGrid && index >= 4 && "lg:hidden")}
            >
              {item.content}
            </div>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      {count > 1 && (
        <nav
          aria-label={`${label}: elegir diapositiva`}
          className={cn("mt-2 flex justify-center", desktopGrid && "lg:hidden", HIDE_WITHOUT_JS)}
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Ir a la diapositiva ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => goTo(index)}
              className="group grid h-11 w-8 touch-manipulation place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
            >
              {/* El punto activo es más ancho y más oscuro: no se distingue solo por el color. */}
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground motion-safe:transition-[width] group-aria-[current=true]:w-6 group-aria-[current=true]:bg-primary" />
            </button>
          ))}
        </nav>
      )}
    </section>
  );
}

function ArrowButton({ direction, onClick }: { direction: CarouselDirection; onClick: () => void }) {
  const Icon = direction === "previous" ? ArrowLeft : ArrowRight;
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-lg"
      onClick={onClick}
      className="pointer-events-auto touch-manipulation rounded-full shadow-sm"
    >
      <Icon aria-hidden="true" />
      <span className="sr-only">{direction === "previous" ? "Diapositiva anterior" : "Diapositiva siguiente"}</span>
    </Button>
  );
}

// El track es `relative`, así que el offsetLeft de cada diapositiva es su posición de scroll con snap al inicio.
function slideOffsets(track: HTMLElement): number[] {
  return Array.from(track.children, (slide) => (slide as HTMLElement).offsetLeft);
}

function maxScroll(track: HTMLElement): number {
  return track.scrollWidth - track.clientWidth;
}

function edgesAt(left: number, max: number) {
  return { atStart: left <= EDGE_TOLERANCE, atEnd: left >= max - EDGE_TOLERANCE };
}

function readPosition(track: HTMLElement) {
  const offsets = slideOffsets(track);
  const { atEnd } = edgesAt(track.scrollLeft, maxScroll(track));
  // Con varias tarjetas por vista, al final se ve la última aunque su anclaje no se alcance.
  return { current: atEnd ? offsets.length - 1 : nearestSlideIndex(offsets, track.scrollLeft) };
}
