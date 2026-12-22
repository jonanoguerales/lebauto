// Lógica pura de los carruseles de la portada (sin DOM), para poder probarla con Vitest.

export type CarouselDirection = "previous" | "next";

/** Índice de la diapositiva más cercana a la posición de scroll: la de menor distancia a su punto de anclaje. */
export function nearestSlideIndex(slideOffsets: number[], scrollLeft: number): number {
  let nearest = 0;
  slideOffsets.forEach((offset, index) => {
    if (Math.abs(offset - scrollLeft) < Math.abs(slideOffsets[nearest] - scrollLeft)) {
      nearest = index;
    }
  });
  return nearest;
}

/**
 * Diapositiva a la que lleva «anterior» o «siguiente». En los extremos vuelve al otro lado (rebobina), así que las
 * flechas nunca se desactivan y el foco no se pierde. `atStart`/`atEnd` vienen del scroll real: con varias tarjetas
 * por vista, la última puede verse entera sin que su anclaje sea alcanzable.
 */
export function targetSlideIndex(
  current: number,
  direction: CarouselDirection,
  count: number,
  edges: { atStart: boolean; atEnd: boolean },
): number {
  if (count <= 1) return 0;
  if (direction === "next") {
    return edges.atEnd ? 0 : Math.min(current + 1, count - 1);
  }
  return edges.atStart ? count - 1 : Math.max(current - 1, 0);
}

/** Siguiente testimonio en la rotación automática (vuelve al primero tras el último). */
export function nextRotationIndex(current: number, count: number): number {
  return count > 0 ? (current + 1) % count : 0;
}

/** Elección explícita del usuario con el botón de pausa; «auto» es que todavía no ha pulsado. */
export type RotationChoice = "auto" | "playing" | "paused";

/**
 * Si los testimonios deben avanzar solos (WCAG 2.2.2): nunca con el ratón encima o el foco dentro; con
 * `prefers-reduced-motion: reduce` solo si el usuario pulsa «Reanudar»; y nunca si lo ha pausado.
 */
export function shouldAutoRotate(state: {
  choice: RotationChoice;
  reducedMotion: boolean;
  hovered: boolean;
  focusWithin: boolean;
  count: number;
}): boolean {
  if (state.count < 2 || state.hovered || state.focusWithin) return false;
  return isRotationOn(state.choice, state.reducedMotion);
}

/** Si el botón de pausa debe ofrecer «Pausar» (la rotación está activa) o «Reanudar». */
export function isRotationOn(choice: RotationChoice, reducedMotion: boolean): boolean {
  return choice === "auto" ? !reducedMotion : choice === "playing";
}
