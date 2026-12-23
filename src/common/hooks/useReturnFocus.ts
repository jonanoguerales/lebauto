import { useRef } from "react";
import { currentOpener, rememberOpener } from "@/common/helpers/return-focus";

interface AutoFocusHandlers {
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Devuelve el foco al cerrar un diálogo de Radix (AC-36). Radix solo sabe volver a su `Trigger`, y los del dashboard se
 * abren desde el estado del padre: sin esto el foco cae a `<body>`. Los manejadores de quien lo usa van antes y, como en
 * Radix, `preventDefault()` anula este comportamiento. El contenido no debe usar `autoFocus`: Radix no avisaría al abrir.
 */
export function useReturnFocus({ onOpenAutoFocus, onCloseAutoFocus }: AutoFocusHandlers) {
  const targetRef = useRef<(() => HTMLElement | null) | null>(null);

  return {
    onOpenAutoFocus: (event: Event) => {
      const opener = currentOpener();
      targetRef.current = opener && rememberOpener(opener);
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event);
      const target = event.defaultPrevented ? null : targetRef.current?.();
      targetRef.current = null;
      if (!target) return;
      event.preventDefault();
      target.focus();
    },
  };
}
