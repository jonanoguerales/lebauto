// Comportamiento del diálogo abierto: foco, desplazamiento y cierre por el fondo. Va en el chunk diferido; lo que
// necesita la primera carga está en chatbot.popup.ts.

/** Último mensaje de Lebi: describe el diálogo, para oír la pregunta actual al abrirlo o reabrirlo. */
export const CHAT_QUESTION_ID = "chatbot-current-question";

/**
 * Alternativa a `closedby="any"` donde no existe (Safari). El fondo cierra el popup solo si se pulsó en él y se
 * soltó fuera del diálogo: seleccionar texto dentro y soltar fuera, o al revés, no lo cierra. Se mira la posición
 * porque, si se pulsa y se suelta en elementos distintos, el destino del clic es el propio <dialog>.
 */
export function isBackdropClick(
  pressedOnBackdrop: boolean,
  release: { clientX: number; clientY: number },
  box: Pick<DOMRect, "top" | "right" | "bottom" | "left">,
): boolean {
  const inside =
    release.clientX >= box.left && release.clientX <= box.right && release.clientY >= box.top && release.clientY <= box.bottom;
  return pressedOnBackdrop && !inside;
}

// Al contestar, el control usado desaparece y el foco caería a <body>: las funciones siguientes lo llevan al control
// principal del paso nuevo. Los destinos se marcan con `data-chat-focus`.

export type ChatFocusTarget = "field" | "option" | "back" | "log";

interface ChatStepControls {
  hasField: boolean;
  hasOption: boolean;
  hasBack: boolean;
  /** Enfocar el campo abriría el teclado en pantalla sin que el usuario lo haya pedido. */
  opensKeyboard: boolean;
}

/** Control principal del paso: el campo, la primera opción o, si no hay, «Atrás» y la conversación. */
export function chatFocusTarget({ hasField, hasOption, hasBack, opensKeyboard }: ChatStepControls): ChatFocusTarget {
  if (hasField) return opensKeyboard ? "log" : "field";
  if (hasOption) return "option";
  return hasBack ? "back" : "log";
}

const find = (dialog: HTMLElement, target: ChatFocusTarget) =>
  dialog.querySelector<HTMLElement>(`[data-chat-focus="${target}"]:not(:disabled)`);

/** En táctil, enfocar un campo abre el teclado en pantalla. */
export const opensKeyboardOnFocus = () => window.matchMedia("(hover: none) and (pointer: coarse)").matches;

/** El usuario está en el campo de respuesta: en táctil, con el teclado abierto. */
export const isInChatField = () => document.activeElement?.matches('[data-chat-focus="field"]') ?? false;

/** Enfoca el control principal del paso. `typed`: el usuario ya estaba escribiendo (teclado en pantalla abierto). */
export function focusChatStep(dialog: HTMLElement, typed = false): void {
  const target = chatFocusTarget({
    hasField: find(dialog, "field") !== null,
    hasOption: find(dialog, "option") !== null,
    hasBack: find(dialog, "back") !== null,
    opensKeyboard: !typed && opensKeyboardOnFocus(),
  });
  find(dialog, target)?.focus({ preventScroll: true });
}

/** Mientras se procesa la solicitud no hay control que usar: el foco espera en la conversación. */
export function holdChatFocus(dialog: HTMLElement): void {
  if (document.activeElement !== find(dialog, "field")) find(dialog, "log")?.focus({ preventScroll: true });
}

/** Sigue si la persona está abajo del todo; deja de estarlo al subir. Bajar a medias (desplazamiento suave) no cuenta. */
export function isFollowing(wasFollowing: boolean, log: Pick<HTMLElement, "scrollTop" | "scrollHeight" | "clientHeight">, lastTop: number): boolean {
  if (log.scrollHeight - log.clientHeight - log.scrollTop < 32) return true;
  return wasFollowing && log.scrollTop >= lastTop;
}

/** Baja al último mensaje, sin dejar fuera de la vista la opción que tiene el foco. */
export function scrollToLatest(log: HTMLElement, behavior?: ScrollBehavior): void {
  const focused = document.activeElement;
  const limit =
    focused && focused !== log && log.contains(focused)
      ? log.scrollTop + focused.getBoundingClientRect().top - log.getBoundingClientRect().top - 8
      : log.scrollHeight;
  log.scrollTo({ top: Math.min(log.scrollHeight, limit), behavior });
}
