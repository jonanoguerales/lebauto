"use client";

import { useLinkStatus } from "next/link";
import { clsx } from "clsx";

// Indicador de navegación en curso: va dentro de un <Link> y se ve solo si la página de destino tarda (el catálogo
// espera a los datos; una ficha no generada en el build se renderiza al pedirla). Siempre está en el DOM y con
// posición absoluta, así que no mueve nada (sin CLS). Aparece a los 200 ms (`animate-appear-delayed`, solo
// visibilidad) para no parpadear en las navegaciones rápidas, y late solo sin `prefers-reduced-motion`.
// Es decorativo: el lector de pantalla no anuncia estados intermedios de carga (MWG · accessibility, §8).
export function LinkPendingHint({ className }: { className: string }) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      data-pending={pending || undefined}
      className={clsx("pointer-events-none invisible absolute data-pending:visible data-pending:animate-appear-delayed", className)}
    >
      <span className={clsx("block size-full rounded-full bg-current", pending && "animate-pulse")} />
    </span>
  );
}
