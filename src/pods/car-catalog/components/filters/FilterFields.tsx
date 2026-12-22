"use client";

import { useId, type ReactNode } from "react";
import { Checkbox } from "@/common/components/ui/checkbox";
import { Label } from "@/common/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { cn } from "@/common/helpers/cn";
import { useCatalogFilters } from "../../car-catalog.hooks";
import type { ArrayFilterKey } from "../../car-catalog.vm";

// Piezas comunes de los filtros (guías MWG forms, checkbox y form-factor-adaptation):
// - la casilla va dentro de su etiqueta: la fila entera (≥ 44 px de alto) es el área clicable y le da nombre;
// - cada grupo de casillas o de selects va en un fieldset con su legend (oculta si el acordeón ya la rotula).

interface FilterCheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
  className?: string;
}

export function FilterCheckbox({ checked, onCheckedChange, children, className }: FilterCheckboxProps) {
  return (
    <Label className={cn("flex min-h-11 cursor-pointer items-center gap-2", className)}>
      <Checkbox checked={checked} onCheckedChange={(value) => onCheckedChange(value === true)} />
      {children}
    </Label>
  );
}

export interface FilterOption {
  value: string;
  /** Texto (y adorno decorativo, si lo hay) de la etiqueta. */
  label: ReactNode;
}

interface FilterCheckboxGroupProps {
  filterKey: ArrayFilterKey;
  legend: string;
  /** La legend solo para lectores de pantalla cuando el título del acordeón ya dice lo mismo. */
  hideLegend?: boolean;
  options: FilterOption[];
  className?: string;
  listClassName?: string;
}

/** Grupo de casillas de un filtro de valores múltiples: lee y escribe la URL. */
export function FilterCheckboxGroup({
  filterKey,
  legend,
  hideLegend = false,
  options,
  className,
  listClassName,
}: FilterCheckboxGroupProps) {
  const { filters, setFilter, removeFilter } = useCatalogFilters();
  const selected = filters[filterKey];
  return (
    <fieldset className={className}>
      <legend className={hideLegend ? "sr-only" : "mb-2 font-semibold"}>{legend}</legend>
      <div className={listClassName}>
        {options.map((option) => (
          <FilterCheckbox
            key={option.value}
            checked={selected?.includes(option.value) ?? false}
            onCheckedChange={(checked) =>
              checked ? setFilter(filterKey, option.value) : removeFilter(filterKey, option.value)
            }
          >
            {option.label}
          </FilterCheckbox>
        ))}
      </div>
    </fieldset>
  );
}

export interface SelectBound {
  value: string;
  onChange: (value: string) => void;
}

interface FilterSelectRangeProps {
  legend: string;
  from: SelectBound;
  to: SelectBound;
  options: { value: string; label: string }[];
  /**
   * Rango opcional (potencia, cilindrada): añade la opción «Desde»/«Hasta» sin límite (`none`) y la etiqueta queda
   * solo para lectores de pantalla, porque el propio select ya la muestra.
   */
  optional?: boolean;
}

const SELECT_BOUNDS = [
  ["from", "Desde"],
  ["to", "Hasta"],
] as const;

/** Par de selects «Desde» / «Hasta» con su fieldset, cada uno con su etiqueta asociada. */
export function FilterSelectRange({ legend, from, to, options, optional = false }: FilterSelectRangeProps) {
  const id = useId();
  const bounds = { from, to };
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className={optional ? "flex gap-2" : "grid grid-cols-2 gap-4 p-1"}>
        {SELECT_BOUNDS.map(([key, label]) => (
          <div key={key} className="flex flex-col gap-1">
            <Label htmlFor={`${id}-${key}`} className={optional ? "sr-only" : undefined}>
              {label}
            </Label>
            <Select value={bounds[key].value} onValueChange={bounds[key].onChange}>
              <SelectTrigger id={`${id}-${key}`} className={cn("data-[size=default]:h-11", optional && "w-[120px]")}>
                <SelectValue placeholder={label} />
              </SelectTrigger>
              <SelectContent>
                {optional && <SelectItem value="none">{label}</SelectItem>}
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
