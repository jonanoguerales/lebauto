import { X } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import type { ActiveFilter } from "../../car-catalog.filters";

interface ActiveFiltersProps {
  activeFilters: ActiveFilter[];
  onRemove: (type: string, value: string) => void;
  onClear: () => void;
}

/**
 * «Tu búsqueda»: etiquetas de los filtros activos y «Eliminar filtros». Cada etiqueta es entera un botón de 44 px
 * de alto que quita su filtro; su nombre accesible empieza por la acción y contiene el texto visible.
 */
export function ActiveFilters({ activeFilters, onRemove, onClear }: ActiveFiltersProps) {
  if (activeFilters.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Tu búsqueda</h3>
        <Button variant="link" className="text-sm h-11 px-0" onClick={onClear}>
          Eliminar filtros
        </Button>
      </div>
      <ul className="flex flex-wrap gap-2 mb-6">
        {activeFilters.map((filter) => (
          <li key={`${filter.type}-${filter.value}`}>
            <Badge asChild variant="secondary" className="min-h-11 gap-1 cursor-pointer">
              <button
                type="button"
                aria-label={`Quitar filtro: ${filter.value}`}
                onClick={() => onRemove(filter.type, filter.value)}
              >
                {filter.value}
                <X aria-hidden="true" className="h-3 w-3" />
              </button>
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
