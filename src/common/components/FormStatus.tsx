"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/common/helpers/cn";

interface Props {
  /** Estado de `useFormAction`: cada respuesta es un objeto nuevo. */
  state: { status: "idle" | "error" | "success"; message?: string };
  isPending: boolean;
}

/**
 * Resultado de un formulario público: única región `role="status"`, siempre en el DOM para que el cambio se anuncie. Se
 * vacía mientras se envía, así un segundo fallo con el mismo texto se vuelve a anunciar. El foco no se mueve (el botón
 * sigue listo para reintentar), pero la región se trae a la vista: con Enter se puede enviar desde un campo de arriba.
 * Sin JavaScript, `autofocus` hace lo mismo al cargar la respuesta.
 */
export function FormStatus({ state, isPending }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const message = isPending ? undefined : state.message;

  useEffect(() => {
    if (state.message) ref.current?.scrollIntoView({ block: "nearest" });
  }, [state]);

  return (
    <div
      ref={ref}
      role="status"
      tabIndex={-1}
      autoFocus={Boolean(state.message)}
      className={cn(
        "scroll-mt-40 scroll-mb-24 rounded-sm text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        message && "border-l-2 px-4 py-1",
        state.status === "success" ? "border-foreground text-foreground" : "border-destructive-text text-destructive-text",
      )}
    >
      {message}
    </div>
  );
}
