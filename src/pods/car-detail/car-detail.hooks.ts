import { useEffect, useRef, useState } from "react";
import { waitForTransitions } from "@/common/helpers/wait-for-transitions";
import { galleryKeyAction, initialSlide, settleSlide, slideBy, slideTo } from "./car-detail.gallery";

// Estado de un carrusel de la galería (AC-9): la imagen principal y el visor usan uno cada uno. La animación
// es CSS; aquí solo se decide qué capa entra, cuál sale y en qué dirección.
export function useGallerySlides(total: number) {
  const [slide, setSlide] = useState(initialSlide);

  const previous = () => setSlide((state) => slideBy(state, -1, total));
  const next = () => setSlide((state) => slideBy(state, 1, total));

  return {
    slide,
    previous,
    next,
    select: (index: number) => setSlide((state) => slideTo(state, index)),
    reset: (index: number) => setSlide(initialSlide(index)),
    settle: (index: number) => setSlide((state) => settleSlide(state, index)),
    onKeyDown: (event: React.KeyboardEvent) => {
      const action = galleryKeyAction(event, total);
      if (!action) return;
      event.preventDefault();
      if (action === "previous") previous();
      else next();
    },
  };
}

/**
 * Retira la capa que sale cuando acaban sus transiciones. Se consultan con `getAnimations()` en lugar de esperar
 * a `transitionend`, que con movimiento reducido no llega nunca (guía `motion`): sin transiciones se retira ya.
 * Devuelve la ref que se pone en la capa que sale.
 */
export function useLeavingLayer(leaving: number | null, onSettled: (index: number) => void) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (leaving === null || !ref.current) return;
    let ignore = false;
    void waitForTransitions(ref.current, { subtree: false }).then(() => {
      if (!ignore) onSettled(leaving);
    });
    return () => {
      ignore = true;
    };
  }, [leaving, onSettled]);

  return ref;
}
