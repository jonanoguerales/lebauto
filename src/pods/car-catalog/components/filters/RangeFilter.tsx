"use client";

import { useId, type ReactNode } from "react";
import { Calendar1, DollarSign, Gauge } from "lucide-react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { cn } from "@/common/helpers/cn";
import { useDebouncedRange, type RangeBound } from "@/common/hooks/useDebouncedRange";
import { useDraftState } from "@/common/hooks/useDraftState";
import { useCatalogFilters } from "../../car-catalog.hooks";
import {
  getRangeFilters,
  rangeFilterHandlers,
  rangeUrlValues,
  visibleRangeError,
  type RangeFieldError,
  type RangeFilterName,
} from "../carFilterRanges";

interface RangeFilterUi {
  item: string;
  title: string;
  icon: ReactNode;
  labels: Record<RangeBound, string>;
  inputClassName?: string;
}

const UI: Record<RangeFilterName, RangeFilterUi> = {
  price: { item: "precio", title: "Precio", icon: <DollarSign className="h-5 w-5" />, labels: { min: "Mínimo", max: "Máximo" }, inputClassName: "mt-1" },
  year: { item: "año", title: "Año", icon: <Calendar1 className="h-5 w-5" />, labels: { min: "Desde", max: "Hasta" } },
  km: { item: "km", title: "Kilómetros", icon: <Gauge className="h-5 w-5" />, labels: { min: "Desde", max: "Hasta" }, inputClassName: "mt-1" },
};

const BOUNDS: RangeBound[] = ["min", "max"];

interface RangeFilterProps {
  name: RangeFilterName;
  /** Error del rango: vive en CarFilters, que deriva de él la región viva del panel (una por panel). */
  error: RangeFieldError | null;
  onErrorChange: (error: RangeFieldError | null) => void;
}

// Filtro de rango (precio, año o km, AC-4). Los campos son un borrador de la URL: arrancan con su valor y vuelven
// a él cuando cambia. Si un extremo cruza al otro, se corrige y el error queda junto al campo (aria-invalid y
// aria-describedby solo mientras se ve), sin toast. El hueco del mensaje está reservado: al aparecer no mueve nada.
export function RangeFilter({ name, error, onErrorChange }: RangeFilterProps) {
  const { filters, setFilter } = useCatalogFilters();
  const currentYear = new Date().getFullYear();
  const config = getRangeFilters(currentYear)[name];
  const ui = UI[name];
  const urlValues = rangeUrlValues(config, filters);
  const [min, setMin] = useDraftState(urlValues.min);
  const [max, setMax] = useDraftState(urlValues.max);
  const draft = { min, max };
  const shownError = visibleRangeError(error, urlValues);
  // Ids propios de cada panel: el lateral y el panel móvil montan a la vez su copia de los filtros.
  const id = useId();
  const errorId = `${id}-error`;

  const validate = useDebouncedRange({
    min,
    max,
    setMin,
    setMax,
    ...rangeFilterHandlers(config, draft, setFilter, onErrorChange),
  });

  const handleChange = (bound: RangeBound, value: string) => {
    (bound === "min" ? setMin : setMax)(value);
    if (error) onErrorChange(null);
    (bound === "min" ? validate.validateMin : validate.validateMax)(value);
  };

  return (
    <AccordionItem value={ui.item}>
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          {ui.icon}
          <span>{ui.title}</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <fieldset className="pt-2">
          <legend className="sr-only">{ui.title}</legend>
          <div className="grid grid-cols-2 gap-4 p-1">
            {BOUNDS.map((bound) => {
              const inputId = `${id}-${bound}`;
              const invalid = shownError?.bound === bound;
              return (
                <div key={bound}>
                  <Label htmlFor={inputId}>{ui.labels[bound]}</Label>
                  <Input
                    id={inputId}
                    type="number"
                    max={name === "year" && bound === "min" ? currentYear : undefined}
                    value={draft[bound]}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? errorId : undefined}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => handleChange(bound, e.target.value)}
                    className={cn("h-11", ui.inputClassName)}
                  />
                </div>
              );
            })}
          </div>
          {/* Siempre en el DOM con el alto de dos líneas reservado; el anuncio lo hace la región viva del panel. */}
          <p id={errorId} className="mt-2 min-h-10 px-1 text-sm text-destructive-text">
            {shownError?.message}
          </p>
        </fieldset>
      </AccordionContent>
    </AccordionItem>
  );
}
