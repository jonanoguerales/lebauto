"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { NAV_ITEMS } from "./nav-items";
import { LinkPendingHint } from "@/common/components/LinkPendingHint";
import { canCloseFromButton, isOutsideClick } from "./outside-click";
import { waitForTransitions } from "@/common/helpers/wait-for-transitions";

/** `closing`: el panel sigue abierto (modal) mientras corre la animación de salida. */
export type MenuState = "closed" | "open" | "closing";

// Curva de las animaciones originales (framer-motion `ease: [0.76, 0, 0.24, 1]`).
const EASE = "motion-safe:ease-[cubic-bezier(0.76,0,0.24,1)]";

// «Mostrado» = el <dialog> está abierto (`[open]`) y no está saliendo (`data-state="closing"`). Se mira el atributo
// `open` y no el estado de React para que el panel también se vea cuando lo abre el navegador sin JavaScript.
// Los `starting:` llevan el mismo selector que el estado mostrado: con menos especificidad no se aplicarían.
// Panel: entra desde la derecha (traslación del ancho del panel + la curva). Con movimiento reducido no se
// desplaza: aparece con un fundido corto. `display` y `overlay` con allow-discrete para salir del top layer.
const DIALOG_CLASSES = [
  "group/menu fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-auto max-w-none overflow-hidden overscroll-contain border-0 bg-transparent p-0 open:flex",
  "backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-transparent",
  "motion-safe:translate-x-full motion-safe:open:not-data-[state=closing]:translate-x-0 motion-safe:starting:open:not-data-[state=closing]:translate-x-full",
  "motion-safe:transition-[translate,display,overlay] motion-safe:duration-800",
  // Al cerrar, `display`/`overlay` sin retardo: close() se llama cuando ya ha terminado la salida.
  "motion-safe:data-[state=closing]:[transition-duration:800ms,0s,0s]",
  "motion-reduce:opacity-0 motion-reduce:open:not-data-[state=closing]:opacity-100 motion-reduce:starting:open:not-data-[state=closing]:opacity-0",
  "motion-reduce:transition-[opacity,display,overlay] motion-reduce:duration-150",
  "motion-reduce:data-[state=closing]:[transition-duration:150ms,0s,0s]",
  "transition-discrete",
  EASE,
].join(" ");

// Curva blanca del borde izquierdo: se aplana al abrir (1 s) y vuelve a curvarse al cerrar (0,8 s).
const CURVE_CLASSES = [
  "-mr-px h-full w-[100px] shrink-0 origin-right fill-white motion-reduce:invisible",
  "group-open/menu:group-not-data-[state=closing]/menu:scale-x-0 motion-safe:starting:group-open/menu:group-not-data-[state=closing]/menu:scale-x-100",
  "motion-safe:transition-[scale] motion-safe:duration-800 motion-safe:group-open/menu:group-not-data-[state=closing]/menu:duration-1000",
  EASE,
].join(" ");

// Cada enlace entra desde 80 px a la derecha, escalonado 70 ms por posición (`--i`).
const ITEM_CLASSES = [
  "group/item relative flex items-center",
  "motion-safe:translate-x-20 motion-safe:group-open/menu:group-not-data-[state=closing]/menu:translate-x-0 motion-safe:starting:group-open/menu:group-not-data-[state=closing]/menu:translate-x-20",
  "motion-safe:transition-[translate] motion-safe:duration-800 motion-safe:[transition-delay:calc(var(--i)*70ms)]",
  EASE,
].join(" ");

// Punto del enlace activo; al pasar el ratón por otro enlace, el punto se va a ese enlace.
const DOT_BASE =
  "absolute -left-5 size-2.5 rounded-full bg-black sm:-left-[30px] motion-safe:transition-[scale] motion-safe:duration-400 motion-safe:group-hover/item:duration-300";
const DOT_ACTIVE =
  "scale-100 group-has-[li:hover]/list:scale-0 group-has-[li:hover]/list:group-hover/item:scale-100";
const DOT_INACTIVE = "scale-0 group-hover/item:scale-100";

interface MobileMenuDialogProps {
  id: string;
  state: MenuState;
  pathname: string;
  logo: React.ReactNode;
  returnFocusTo: React.RefObject<HTMLButtonElement | null>;
  onRequestClose: () => void;
  onClosed: () => void;
  /** El navegador abrió el panel sin JavaScript (Invoker Commands) antes de hidratar: React pasa a «open». */
  onOpenedWithoutScript: () => void;
}

// Menú móvil como <dialog> modal: el resto de la página queda inerte, Escape lo cierra y el foco vuelve al
// botón que lo abrió. El estado de React manda: este efecto abre el diálogo y lo cierra tras la animación.
export function MobileMenuDialog({
  id,
  state,
  pathname,
  logo,
  returnFocusTo,
  onRequestClose,
  onClosed,
  onOpenedWithoutScript,
}: MobileMenuDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  // `true` cuando el panel ha terminado de entrar: hasta entonces se ignoran el clic fuera y el botón de cerrar
  // (el segundo toque de un doble toque al abrir cae en el fondo o, sin movimiento, sobre el botón de cerrar).
  const enteredRef = useRef(false);
  const syncOpenedWithoutScript = useEffectEvent(onOpenedWithoutScript);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    enteredRef.current = false;
    if (state === "open") {
      if (!dialog.open) {
        dialog.showModal();
        closeButtonRef.current?.focus();
      }
      let cancelledEntry = false;
      // Solo la transición del propio panel (0,8 s, o 150 ms con movimiento reducido), no el escalonado de enlaces.
      waitForTransitions(dialog, { subtree: false }).then(() => {
        if (!cancelledEntry) enteredRef.current = true;
      });
      return () => {
        cancelledEntry = true;
      };
    }

    if (state === "closed") {
      // Abierto por el navegador antes de hidratar: el estado de React se pone al día (mismo panel, sin reabrir).
      if (dialog.open) {
        syncOpenedWithoutScript();
        return;
      }
      // Si el navegador no pudo devolver el foco (el botón estaba oculto), se devuelve aquí.
      if (restoreFocusRef.current) returnFocusTo.current?.focus();
      restoreFocusRef.current = false;
      return;
    }

    if (!dialog.open) return;
    let cancelled = false;
    waitForTransitions(dialog).then(() => {
      if (!cancelled) dialog.close();
    });
    return () => {
      cancelled = true;
    };
  }, [state, returnFocusTo]);

  return (
    <dialog
      ref={dialogRef}
      id={id}
      aria-labelledby={`${id}-title`}
      data-state={state}
      className={DIALOG_CLASSES}
      onCancel={(event) => {
        // Escape: se cierra con la animación de salida (si el navegador deja cancelar el cierre inmediato).
        if (!event.cancelable || state === "closed") return;
        event.preventDefault();
        onRequestClose();
      }}
      onClose={() => {
        restoreFocusRef.current = !document.activeElement || document.activeElement === document.body;
        onClosed();
      }}
      onClick={(event) => {
        // Clic fuera del panel (fondo o zona de la curva): cierra el menú, pero no mientras está entrando.
        if (isOutsideClick(event.target, event.currentTarget, enteredRef.current)) onRequestClose();
      }}
    >
      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none" className={CURVE_CLASSES}>
        <path d="M100 0 Q-100 50 100 100 Z" />
      </svg>

      <div className="flex h-full flex-col overflow-y-auto overscroll-contain bg-white px-10 pt-[30px] pb-16 text-black max500:w-screen">
        <div className="flex flex-col gap-2.5 px-3 text-[30px] sm:gap-3 sm:text-[38px]">
          <div className="mb-6 flex items-center justify-between">
            {logo}
            {/* Sin JavaScript cierra con `command="close"`; con JavaScript se cancela la acción nativa y se cierra con
                la animación de salida. Con puntero se ignora mientras el panel entra (doble toque); con teclado no.
                Es el primer control: recibe el foco al abrir (`autoFocus`, que el HTML del servidor conserva). */}
            <button
              ref={closeButtonRef}
              type="button"
              command="close"
              commandfor={id}
              autoFocus
              onClick={(event) => {
                if (state === "closed") return;
                event.preventDefault();
                if (canCloseFromButton(event.detail, enteredRef.current)) onRequestClose();
              }}
              aria-label="Cerrar menú"
              className="flex size-11 items-center justify-center rounded-md"
            >
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>

          {/* h1: el modal deja inerte la página, así que es el primer encabezado de su ámbito (guía `dialog`). Cerrado
              no se pinta ni está en el árbol de accesibilidad: solo hay un h1 visible en cada momento. */}
          <h1 id={`${id}-title`} className="mt-8 mb-2 border-b border-gray-300 text-[11px] text-gray-600 uppercase sm:mb-4">
            Navegación
          </h1>
          <ul className="group/list flex flex-col gap-2.5 sm:gap-3">
            {NAV_ITEMS.map((item, index) => {
              const active = pathname === item.href;
              // El menú sigue abierto mientras carga la página de destino, con una barra bajo el enlace: otra forma que el
              // punto de la página actual, para que se distinga también sin movimiento. Se cierra al cambiar la ruta
              // (NavbarShell); si el enlace es la página actual, se cierra ya.
              return (
                <li key={item.href} className={ITEM_CLASSES} style={{ "--i": index } as React.CSSProperties}>
                  <span aria-hidden="true" className={`${DOT_BASE} ${active ? DOT_ACTIVE : DOT_INACTIVE}`} />
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={active ? onRequestClose : undefined}
                    className="block w-full text-black hover:text-gray-500 motion-safe:transition-colors"
                  >
                    {item.title}
                    <LinkPendingHint className="inset-x-0 -bottom-0.5 h-0.5 text-black" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </dialog>
  );
}
