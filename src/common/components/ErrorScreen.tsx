"use client";

import { useEffect, useRef, useTransition } from "react";
import { Button, buttonVariants } from "@/common/components/ui/button";
import { cn } from "@/common/helpers/cn";

interface Props {
  /** Vuelve a pedir y pintar lo que falló (prop `retry` de error.tsx, Next 16.3+). */
  retry: () => void;
  className?: string;
}

/**
 * Contenido de las páginas de error (`error.tsx` y `global-error.tsx`). No enseña el error: puede llevar detalles
 * internos. El foco va al título, porque lo que lo tenía ha desaparecido. El enlace es un <a> normal: carga la web de
 * nuevo, que también sirve si lo que ha fallado es la propia portada.
 */
export function ErrorScreen({ retry, className }: Props) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isRetrying, startTransition] = useTransition();

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className={cn("flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center", className)}>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="mb-6 scroll-mt-40 rounded-sm text-3xl font-bold text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        No hemos podido cargar la página
      </h1>
      <p className="mb-8 max-w-prose text-muted-foreground">
        Ha ocurrido un error inesperado. Comprueba tu conexión y vuelve a intentarlo.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Button
          type="button"
          aria-disabled={isRetrying}
          onClick={() => {
            if (!isRetrying) startTransition(() => retry());
          }}
        >
          {isRetrying ? "Reintentando..." : "Reintentar"}
        </Button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- recarga completa a propósito: <Link> a la misma ruta no quita el error */}
        <a href="/" className={buttonVariants({ variant: "outline" })}>
          Volver al inicio
        </a>
      </div>
    </div>
  );
}
