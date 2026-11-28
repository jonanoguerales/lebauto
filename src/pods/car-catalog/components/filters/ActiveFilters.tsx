import { X } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import type { ActiveFilter } from "../../car-catalog.filters";

interface ActiveFiltersProps {
  activeFilters: ActiveFilter[];
  onRemove: (type: string, value: string) => void;
  onClear: () => void;
}

/** «Tu búsqueda»: etiquetas de los filtros activos, cada una con su botón para quitarla, y «Eliminar filtros». */
export function ActiveFilters({ activeFilters, onRemove, onClear }: ActiveFiltersProps) {
  if (activeFilters.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Tu búsqueda</h3>
        <Button variant="link" className="text-sm h-auto p-0" onClick={onClear}>
          Eliminar filtros
        </Button>
      </div>
      <div className="flex flex-wrap gap-2 mb-6">
        {activeFilters.map((filter, index) => (
          <Badge key={index} variant="secondary" className="flex items-center gap-1">
            {filter.value}
            <button
              onClick={() => onRemove(filter.type, filter.value)}
              className="ml-1 rounded-full hover:bg-muted p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
