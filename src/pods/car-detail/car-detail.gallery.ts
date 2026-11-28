// Lógica pura de la galería de la ficha (AC-9): índices con vuelta, dirección de la animación, teclado del
// visor y variantes del deslizamiento. Sin React, para poder probarla con Vitest.

export const GALLERY_PLACEHOLDER = "/placeholder.svg";

/** Índice tras avanzar `step` posiciones, con vuelta del final al principio y al revés. */
export function wrapIndex(index: number, step: number, total: number): number {
  return (index + step + total) % total;
}

/** Dirección de la animación al saltar de `from` a `to` (1 = hacia delante, -1 = hacia atrás). */
export function directionTowards(from: number, to: number): 1 | -1 {
  return to > from ? 1 : -1;
}

/** Estado de carga inicial: todas las imágenes «cargando». */
export function allLoading(images: string[] | undefined): Record<number, boolean> {
  return Object.fromEntries((images ?? []).map((_, index) => [index, true]));
}

/** URL de la imagen o el marcador de posición si falta. */
export function gallerySrc(src: string | undefined): string {
  return src || GALLERY_PLACEHOLDER;
}

export type LightboxKeyAction = "close" | "previous" | "next" | null;

/** Qué hace una tecla con el visor: Escape lo cierra y las flechas navegan si hay más de una imagen. */
export function lightboxKeyAction(key: string, isOpen: boolean, total: number): LightboxKeyAction {
  if (!isOpen) return null;
  if (key === "Escape") return "close";
  if (total > 1 && key === "ArrowLeft") return "previous";
  if (total > 1 && key === "ArrowRight") return "next";
  return null;
}

// Variantes del deslizamiento (motion): entra por el lado de la dirección y sale por el contrario.
export const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%", opacity: 0, scale: 0.98,
  }),
  center: {
    zIndex: 1, x: 0, opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
  },
  exit: (direction: number) => ({
    zIndex: 0, x: direction < 0 ? "100%" : "-100%", opacity: 0, scale: 0.98, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
  }),
};
