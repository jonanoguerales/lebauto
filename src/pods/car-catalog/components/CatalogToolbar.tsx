"use client";

import { Filter, Grid, List } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { Button } from "@/common/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { useCatalogFilters, useCatalogUi } from "../car-catalog.hooks";
import { countActiveFilters } from "../car-catalog.filters";
import { parseSort } from "../car-catalog.sort";

// Islas de la barra de resultados (el contador es HTML de servidor). Leen el estado de CatalogShell.

/** Conmutador lista / cuadrícula (solo en escritorio). */
export function ViewToggle() {
  const { view, setView } = useCatalogUi();
  return (
    <div className="hidden lg:flex gap-2">
      <Button
        variant={view === "grid" ? "default" : "outline"}
        size="icon"
        onClick={() => setView("grid")}
        aria-label="Ver resultados en cuadrícula"
        title="Vista en cuadrícula"
      >
        <Grid className="h-4 w-4" />
      </Button>
      <Button
        variant={view === "list" ? "default" : "outline"}
        size="icon"
        onClick={() => setView("list")}
        aria-label="Ver resultados en lista"
        title="Vista en lista"
      >
        <List className="h-4 w-4" />
      </Button>
    </div>
  );
}

/** Abre el panel de filtros del móvil; la insignia cuenta los filtros de la URL pedida (al momento). */
export function FiltersButton() {
  const { setFiltersOpen } = useCatalogUi();
  const { filters } = useCatalogFilters();
  const activeFiltersCount = countActiveFilters(filters);
  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setFiltersOpen(true)}
      aria-label="Abrir filtros"
      title="Abrir filtros"
      className="lg:hidden relative"
    >
      <Filter className="h-4 w-4" />
      {activeFiltersCount > 0 && (
        <Badge
          variant="destructive"
          className="absolute top-[-10px] right-[-13px] px-1.5 py-0.5 text-xs min-w-[20px] h-5 flex items-center justify-center"
          aria-label="Filtros activos"
          title="Filtros activos"
        >
          {activeFiltersCount}
        </Badge>
      )}
    </Button>
  );
}

/** Orden de los resultados (AC-5): vuelve a la primera página. */
export function SortSelect() {
  const { sort, setSort } = useCatalogFilters();
  return (
    <Select value={sort} onValueChange={(value) => setSort(parseSort(value))}>
      <SelectTrigger aria-label="Ordenar vehículos por">
        <SelectValue placeholder="Ordenar resultados" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="recent">Más recientes</SelectItem>
        <SelectItem value="price-asc">Precio: menor a mayor</SelectItem>
        <SelectItem value="price-desc">Precio: mayor a menor</SelectItem>
        <SelectItem value="km-asc">Kilómetros: menor a mayor</SelectItem>
      </SelectContent>
    </Select>
  );
}
