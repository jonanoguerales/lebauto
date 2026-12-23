"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/common/components/ui/button";

interface FiltersDialogProps {
  open: boolean;
  onClose: () => void;
  total: number;
  /** Hay otra búsqueda en camino: `total` todavía es el de la anterior. */
  pending: boolean;
  children: ReactNode;
}

// Panel de filtros del móvil como <dialog> modal a pantalla completa: el resto de la página queda inerte, Escape
// (o el gesto «atrás») lo cierra y el navegador devuelve el foco al botón «Abrir filtros». Sin bloquear el scroll
// del body: `overscroll-contain` en el diálogo y su ::backdrop (guía prevent-page-scroll-under-modal-dialog).
// Los filtros solo se montan mientras está abierto, como antes (no duplican los del lateral de escritorio).
export function FiltersDialog({ open, onClose, total, pending, children }: FiltersDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={open ? "filters-dialog-title" : undefined}
      onClose={onClose}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden overscroll-contain border-0 bg-white p-0 text-foreground open:flex flex-col backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-transparent"
    >
      {open && (
        <>
          <div className="flex justify-between items-center p-4 border-b">
            <h2 id="filters-dialog-title" className="text-xl font-semibold">
              Filtros
            </h2>
            <Button variant="ghost" size="icon-lg" onClick={onClose} aria-label="Cerrar filtros" autoFocus>
              <X aria-hidden="true" className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain custom-scrollbar">{children}</div>
          <div className="p-4 border-t bg-white">
            {/* Mientras llega la nueva búsqueda no se enseña el total anterior como si fuera el nuevo. El botón sigue
                activo (cierra el panel y el listado muestra su skeleton). */}
            <Button onClick={onClose} className="w-full bg-gray-900 text-white">
              {pending ? "Ver resultados (cargando…)" : `Ver resultados (${total})`}
            </Button>
          </div>
        </>
      )}
    </dialog>
  );
}
