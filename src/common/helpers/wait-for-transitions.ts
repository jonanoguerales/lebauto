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

interface TopLayerEnv {
  css?: Pick<typeof CSS, "supports">;
  doc?: Pick<Document, "createElement" | "body" | "defaultView">;
}

/**
 * ¿Transiciona el navegador `display` de verdad? Firefox acepta `allow-discrete` sin aplicarlo, así que se
 * prueba con un elemento temporal (guía `animate-to-from-top-layer` de Modern Web Guidance).
 */
export function canTransitionDisplay({ css = globalThis.CSS, doc = globalThis.document }: TopLayerEnv = {}): boolean {
  if (!css?.supports?.("transition-behavior", "allow-discrete") || !doc?.body || !doc.defaultView) return false;
  const probe = doc.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  doc.body.appendChild(probe);
  void doc.defaultView.getComputedStyle(probe).display; // fuerza el cálculo del estilo inicial
  probe.style.display = "none";
  const supported = doc.defaultView.getComputedStyle(probe).display === "block";
  probe.remove();
  return supported;
}

/** Un elemento del top layer (dialog, popover) puede animar su salida solo con CSS: `overlay` + `display`. */
export function supportsTopLayerExit(env: TopLayerEnv = {}): boolean {
  const css = env.css ?? globalThis.CSS;
  return Boolean(css?.supports?.("overlay", "auto")) && canTransitionDisplay(env);
}

/**
 * Cierra un `<dialog>` modal con su animación de salida. Donde el navegador no la sabe hacer con CSS, marca
 * `data-closing` (el estado abierto del CSS se escribe con `not-data-closing`), espera a las transiciones y
 * después cierra. Si se reabre mientras tanto (se quita `data-closing`), no cierra.
 */
export async function closeTopLayer(dialog: HTMLDialogElement, env: TopLayerEnv = {}): Promise<void> {
  if (!dialog.open) return;
  if (!supportsTopLayerExit(env)) {
    if (dialog.hasAttribute("data-closing")) return;
    dialog.setAttribute("data-closing", "");
    await waitForTransitions(dialog);
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}
