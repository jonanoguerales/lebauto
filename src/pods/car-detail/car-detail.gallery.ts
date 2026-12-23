// Lógica pura de la galería de la ficha (AC-9): índices con vuelta, dirección del deslizamiento, capas que
// entran y salen, y teclado. Sin React, para poder probarla con Vitest.

export const GALLERY_PLACEHOLDER = "/placeholder.svg";

/** 1 = hacia delante, -1 = hacia atrás, 0 = sin animación (estado inicial o al abrir el visor). */
export type SlideDirection = 1 | -1 | 0;

/** Imagen visible, la que está saliendo (si la hay) y la dirección del último cambio. */
export interface SlideState {
  index: number;
  leaving: number | null;
  direction: SlideDirection;
}

/** Índice tras avanzar `step` posiciones, con vuelta del final al principio y al revés. */
export function wrapIndex(index: number, step: number, total: number): number {
  return (index + step + total) % total;
}

/** Dirección de la animación al saltar de `from` a `to` (1 = hacia delante, -1 = hacia atrás). */
export function directionTowards(from: number, to: number): 1 | -1 {
  return to > from ? 1 : -1;
}

/** Estado de partida: la imagen `index` sin animación de entrada. */
export function initialSlide(index = 0): SlideState {
  return { index, leaving: null, direction: 0 };
}

function moveTo(state: SlideState, index: number, direction: 1 | -1): SlideState {
  if (index === state.index) return state;
  return { index, leaving: state.index, direction };
}

/** Avanza o retrocede una imagen con vuelta; la anterior pasa a ser la capa que sale. */
export function slideBy(state: SlideState, step: 1 | -1, total: number): SlideState {
  if (total <= 1) return state;
  return moveTo(state, wrapIndex(state.index, step, total), step);
}

/** Salta a una imagen concreta (miniatura), animando hacia el lado que corresponde. */
export function slideTo(state: SlideState, index: number): SlideState {
  return moveTo(state, index, directionTowards(state.index, index));
}

/** La capa `index` ha terminado de salir: deja de pintarse. */
export function settleSlide(state: SlideState, index: number): SlideState {
  return state.leaving === index ? { ...state, leaving: null } : state;
}

/** URL de la imagen o el marcador de posición si falta. */
export function gallerySrc(src: string | undefined): string {
  return src || GALLERY_PLACEHOLDER;
}

export type GalleryKeyAction = "previous" | "next" | null;

/** Lo que se mira de un evento de teclado (lo cumplen el de React y el del DOM). */
export interface GalleryKeyEvent {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  target: unknown;
  currentTarget: unknown;
}

/**
 * Flechas del teclado: navegan si hay más de una imagen y el foco está en la propia imagen, nunca en un botón
 * o una miniatura (guía `carousel`: no interceptar teclas de otros controles). Con modificadores son atajos del
 * navegador (Alt+Izquierda es «atrás»). Escape lo gestiona el propio `<dialog>`.
 */
export function galleryKeyAction(event: GalleryKeyEvent, total: number): GalleryKeyAction {
  if (total <= 1 || event.target !== event.currentTarget) return null;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
  if (event.key === "ArrowLeft") return "previous";
  if (event.key === "ArrowRight") return "next";
  return null;
}
