"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/common/components/ui/carousel";
import { cn } from "@/common/helpers/cn";
import { useMediaQuery } from "@/common/hooks/useMediaQuery";
import { useCarouselStore } from "../home.carousel-store";

export interface HomeCarouselItem {
  id: string;
  /** Tarjeta ya renderizada en el servidor (CarCardGrid o ChargerCard). */
  content: ReactNode;
}

interface HomeCardsCarouselProps {
  /** Clave con la que se recuerda la diapositiva activa al volver a la portada. */
  carouselId: string;
  label: string;
  items: HomeCarouselItem[];
  /** Clases de las flechas (cada sección decide desde qué ancho se ven). */
  controlsClassName: string;
}

// Isla de cliente de las secciones de coches y cargadores: en escritorio, cuadrícula con las 4 primeras tarjetas;
// en móvil, carrusel con todas. Las tarjetas llegan renderizadas desde el servidor, así que su código no viaja al
// navegador. En el servidor (y sin JavaScript) useMediaQuery da false y el HTML lleva el carrusel con los datos.
export function HomeCardsCarousel({ carouselId, label, items, controlsClassName }: HomeCardsCarouselProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [carouselApi, setCarouselApi] = useState<CarouselApi | undefined>();
  const { setActiveSlide, getActiveSlide } = useCarouselStore();

  // Diapositiva guardada, acotada al número de tarjetas (antes lo hacía el efecto de carga de datos).
  const [initialCarouselIndex] = useState(() =>
    Math.min(getActiveSlide(carouselId) ?? 0, Math.max(items.length - 1, 0)),
  );

  useEffect(() => {
    if (isDesktop || !carouselApi) {
      return;
    }
    if (carouselApi.selectedScrollSnap() !== initialCarouselIndex) {
      carouselApi.scrollTo(initialCarouselIndex, true);
    }
    const onSelect = () => {
      setActiveSlide(carouselId, carouselApi.selectedScrollSnap());
    };
    carouselApi.on("select", onSelect);
    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [isDesktop, carouselApi, setActiveSlide, initialCarouselIndex, carouselId]);

  if (isDesktop) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.slice(0, 4).map((item) => (
          <Fragment key={item.id}>{item.content}</Fragment>
        ))}
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <Carousel
        className="w-full"
        aria-label={label}
        setApi={setCarouselApi}
        opts={{
          align: "start",
          loop: items.length > 1,
          startIndex: initialCarouselIndex,
          duration: 25,
        }}
      >
        <CarouselContent>
          {items.map((item, index) => (
            <CarouselItem
              key={item.id}
              aria-label={`${index + 1} de ${items.length}`}
              className="md:basis-[48%] sm:basis-[65%] basis-[85%]"
            >
              {item.content}
            </CarouselItem>
          ))}
        </CarouselContent>
        {items.length > 1 && (
          <>
            <CarouselPrevious className={cn(controlsClassName, "left-2 z-10")} />
            <CarouselNext className={cn(controlsClassName, "right-2 z-10")} />
          </>
        )}
      </Carousel>
    </div>
  );
}
