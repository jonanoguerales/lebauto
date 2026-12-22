import { useState } from "react";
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
      const action = galleryKeyAction(event.key, total);
      if (!action) return;
      event.preventDefault();
      if (action === "previous") previous();
      else next();
    },
  };
}
