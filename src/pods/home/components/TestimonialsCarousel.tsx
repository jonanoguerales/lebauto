"use client";

import { useEffect, useState, type FocusEvent, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/common/helpers/cn";
import { useMediaQuery } from "@/common/hooks/useMediaQuery";
import { isRotationOn, nextRotationIndex, shouldAutoRotate, type RotationChoice } from "../home.carousel";

const ROTATION_MS = 5000;

export interface TestimonialSlide {
  id: number;
  /** Nombre del cliente, para anunciar el cambio de testimonio. */
  name: string;
  /** Tarjeta ya renderizada en el servidor. */
  card: ReactNode;
}

// Isla mínima de los testimonios: índice activo, rotación cada 5 s y controles. Las tarjetas llegan renderizadas en el
// servidor y se apilan en la misma celda del grid, así que la altura es la del testimonio más alto (sin alturas
// fijas) y sin JavaScript se ve el primero completo. La rotación se para con el botón, con el ratón encima o el foco
// dentro, y no arranca sola con prefers-reduced-motion (WCAG 2.2.2).
export function TestimonialsCarousel({ slides }: { slides: TestimonialSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [choice, setChoice] = useState<RotationChoice>("auto");
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const count = slides.length;
  const rotating = shouldAutoRotate({ choice, reducedMotion, hovered, focusWithin, count });
  const rotationOn = isRotationOn(choice, reducedMotion);

  useEffect(() => {
    if (!rotating) return;
    const interval = setInterval(() => setActiveIndex((current) => nextRotationIndex(current, count)), ROTATION_MS);
    return () => clearInterval(interval);
  }, [rotating, count]);

  // Solo se anuncia el cambio que pide el usuario; la rotación automática no interrumpe al lector de pantalla.
  const select = (index: number) => {
    setActiveIndex(index);
    setAnnouncement(`Testimonio ${index + 1} de ${count}: ${slides[index].name}`);
  };

  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
  };

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Opiniones de clientes"
      className="mx-auto max-w-4xl"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={onBlur}
    >
      <div className="grid overflow-hidden">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${index + 1} de ${count}`}
            className={cn(
              "col-start-1 row-start-1 p-2 motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-in-out",
              index === activeIndex
                ? "translate-x-0 opacity-100"
                : cn("pointer-events-none opacity-0", index < activeIndex ? "-translate-x-full" : "translate-x-full"),
            )}
          >
            {slide.card}
          </div>
        ))}
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      {count > 1 && (
        // Puntos centrados y botón de pausa debajo (móvil) o a la derecha (desde sm). El botón tiene ancho mínimo
        // para que «Pausar»/«Reanudar» no muevan nada al hidratar con prefers-reduced-motion.
        <div className="mt-2 flex flex-col items-center sm:grid sm:grid-cols-[1fr_auto_1fr] [@media(scripting:none)]:hidden">
          <div role="group" aria-label="Elegir testimonio" className="flex sm:col-start-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Ver testimonio ${index + 1}: ${slide.name}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => select(index)}
                className="group grid size-11 touch-manipulation place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
              >
                {/* El punto activo es más ancho y más oscuro: no se distingue solo por el color. */}
                <span className="h-3 w-3 rounded-full bg-muted-foreground motion-safe:transition-[width] group-aria-[current=true]:w-6 group-aria-[current=true]:bg-primary" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setChoice(rotationOn ? "paused" : "playing")}
            className="inline-flex h-11 min-w-28 items-center justify-center gap-2 rounded-md sm:col-start-3 sm:justify-self-end px-3 text-sm font-medium text-muted-foreground touch-manipulation hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {rotationOn ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            {rotationOn ? "Pausar" : "Reanudar"}
            <span className="sr-only"> los testimonios</span>
          </button>
        </div>
      )}
    </section>
  );
}
