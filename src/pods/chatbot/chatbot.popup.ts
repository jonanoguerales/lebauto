// Piezas compartidas entre el botón flotante (primera carga) y el popup del chat (chunk diferido, T-20c).
// Este módulo va en la primera carga: solo constantes y funciones puras, sin dependencias.

export const CHAT_DIALOG_ID = "chatbot-dialog";
export const CHAT_TITLE_ID = "chatbot-dialog-title";

/** Altura del popup: en móvil ocupa toda la pantalla o, en modo compacto, el 60 % para dejar ver la página. */
export function chatPopupHeightClass(compact: boolean): string {
  return compact ? "h-[60dvh] sm:h-[calc(100dvh-8rem)]" : "h-dvh sm:h-[calc(100dvh-8rem)]";
}

// Marco del popup (posición, tamaño y fondo). Lo usan el <dialog> real y el skeleton que se ve mientras se
// descarga el chunk, para que el popup no cambie de sitio ni de tamaño al llegar. Sin `display`: el dialog lo
// activa solo cuando está abierto (`open:flex`) y el skeleton con `flex`. `top-auto`/`m-0`/`p-0`/`border-0` y
// los `max-*` anulan los estilos por defecto de <dialog> (centrado con margin:auto, borde y padding).
export const CHAT_POPUP_FRAME =
  "fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none max-h-none border-0 p-0 bg-card text-foreground shadow-2xl " +
  "flex-col overflow-hidden overscroll-contain sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[400px] sm:max-h-[650px] sm:rounded-xl " +
  "motion-safe:transition-[height] motion-safe:duration-300 motion-safe:ease-out";

// Cabecera común (mismo alto en el skeleton y en el popup, con botones de 44 px).
export const CHAT_POPUP_HEADER =
  "flex flex-row items-center justify-between space-y-0 min-h-16 sm:min-h-19 py-0 pl-3 pr-1.5 sm:pl-4 sm:pr-3 border-b bg-gray-100 dark:bg-gray-800 shrink-0";
export const CHAT_POPUP_TITLE =
  "text-base sm:text-lg font-semibold tracking-tight flex items-center gap-2 text-gray-800 dark:text-gray-100";
