/**
 * Señal que se aborta al pasar `ms` o cuando se aborta `parent`. No se usa `AbortSignal.any` con `AbortSignal.timeout`:
 * Node puede liberar ese temporizador antes de tiempo, y una respuesta que no acababa nunca se quedaba abierta.
 */
export function abortAfter(ms: number, parent?: AbortSignal): { signal: AbortSignal; clearTimer: () => void } {
  const controller = new AbortController();
  const abort = () => {
    clearTimeout(timer);
    controller.abort();
  };
  const timer = setTimeout(abort, ms);
  if (parent?.aborted) abort();
  parent?.addEventListener("abort", abort, { once: true });
  return { signal: controller.signal, clearTimer: () => clearTimeout(timer) };
}
