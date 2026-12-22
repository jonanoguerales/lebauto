// Máximo que se espera a la animación de salida antes de cerrar igualmente (por si una transición no termina).
export const MAX_EXIT_MS = 2000;

type AnimatedElement = Pick<Element, "getAnimations">;

/**
 * Espera a que terminen las transiciones en curso del elemento y, con `subtree` (por defecto), de sus
 * descendientes. Sin transiciones (p. ej. con movimiento reducido) se resuelve enseguida. `getAnimations()`
 * aplica antes los cambios de estilo pendientes, así que incluye las transiciones que acaba de disparar el
 * último render.
 */
export async function waitForTransitions(
  element: AnimatedElement,
  { subtree = true, maxMs = MAX_EXIT_MS }: { subtree?: boolean; maxMs?: number } = {},
): Promise<void> {
  const animations = element.getAnimations({ subtree });
  if (animations.length === 0) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, maxMs);
  });
  await Promise.race([Promise.allSettled(animations.map((animation) => animation.finished)), timeout]);
  clearTimeout(timer);
}
