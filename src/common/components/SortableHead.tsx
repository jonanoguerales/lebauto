import type { ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { TableHead } from "@/common/components/ui/table";
import { cn } from "@/common/helpers/cn";
import type { SortState } from "@/common/helpers/sort";

interface SortableHeadProps<F> {
  sort: SortState<F>;
  field: F;
  onSort: (field: F) => void;
  // Clases del <th> (ancho, alineación del texto).
  className?: string;
  // Disposición del contenido del botón, para conservar el aspecto de cada tabla (p. ej. `flex items-center`).
  buttonClassName?: string;
  children: ReactNode;
}

// MWG sortable-table: botón nativo dentro del <th scope="col"> y estado en aria-sort (solo en la columna
// ordenada). La flecha es decorativa: lucide-react 1.x pone aria-hidden="true" a los iconos sin etiqueta.
// Con `buttonClassName="flex …"` el espacio final y el `inline` de la flecha no cuentan (flex los ignora).
// Sin 'use client': recibe una función por props, así que solo se usa dentro de islas de cliente.
export function SortableHead<F>({ sort, field, onSort, className, buttonClassName, children }: SortableHeadProps<F>) {
  const isSorted = sort.field === field;
  const ariaSort = isSorted ? (sort.direction === "asc" ? "ascending" : "descending") : undefined;
  return (
    <TableHead scope="col" aria-sort={ariaSort} className={className}>
      {/* aria-description es global en ARIA 1.3, pero jsx-a11y aún no lo reconoce. */}
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
      <button
        type="button"
        aria-description="Ordenable"
        onClick={() => onSort(field)}
        className={cn(
          "min-h-11 w-full cursor-pointer rounded-sm [text-align:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          buttonClassName,
        )}
      >
        {children}{" "}
        {isSorted &&
          (sort.direction === "asc" ? (
            <ChevronUp className="inline ml-1 h-4 w-4" />
          ) : (
            <ChevronDown className="inline ml-1 h-4 w-4" />
          ))}
      </button>
    </TableHead>
  );
}
