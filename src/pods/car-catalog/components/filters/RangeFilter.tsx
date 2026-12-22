"use client";

import { useState, type ReactNode } from "react";
import { Calendar1, DollarSign, Gauge } from "lucide-react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { useDebouncedRange, type RangeBound } from "@/common/hooks/useDebouncedRange";
import { useDraftState } from "@/common/hooks/useDraftState";
import { useCatalogFilters } from "../../car-catalog.hooks";
import {
  getRangeFilters,
  rangeFilterHandlers,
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
  /** Anuncia el error en la región viva del panel de filtros (una por panel); "" la vacía. */
  announce: (message: string) => void;
}

// Filtro de rango (precio, año o km, AC-4). Los campos son un borrador de la URL: arrancan con su valor y vuelven
// a él cuando cambia. Si un extremo cruza al otro, se corrige y el error queda junto al campo (aria-invalid y
// aria-describedby solo mientras se ve), sin toast.
export function RangeFilter({ name, announce }: RangeFilterProps) {
  const { filters, setFilter } = useCatalogFilters();
  const currentYear = new Date().getFullYear();
  const config = getRangeFilters(currentYear)[name];
  const ui = UI[name];
  const [min, setMin] = useDraftState(String(filters[config.keys.min] || config.fallback.min));
  const [max, setMax] = useDraftState(String(filters[config.keys.max] || config.fallback.max));
  const [error, setError] = useState<RangeFieldError | null>(null);
  const draft = { min, max };
  const shownError = visibleRangeError(error, draft);
  const errorId = `${name}-range-error`;

  const validate = useDebouncedRange({
    min,
    max,
    setMin,
    setMax,
    ...rangeFilterHandlers(config, draft, setFilter, (next) => {
      setError(next);
      announce(next.message);
    }),
  });

  const handleChange = (bound: RangeBound, value: string) => {
    (bound === "min" ? setMin : setMax)(value);
    if (error) {
      setError(null);
      announce("");
    }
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
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4 p-1">
            {BOUNDS.map((bound) => {
              const id = `${bound}-${name}`;
              const invalid = shownError?.bound === bound;
              return (
                <div key={bound}>
                  <Label htmlFor={id}>{ui.labels[bound]}</Label>
                  <Input
                    id={id}
                    type="number"
                    max={name === "year" && bound === "min" ? currentYear : undefined}
                    value={draft[bound]}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? errorId : undefined}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => handleChange(bound, e.target.value)}
                    className={ui.inputClassName}
                  />
                </div>
              );
            })}
          </div>
          {shownError && (
            <p id={errorId} className="px-1 text-sm text-destructive-text">
              {shownError.message}
            </p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
