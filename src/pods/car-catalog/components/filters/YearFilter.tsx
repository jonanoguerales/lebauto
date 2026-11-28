"use client";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/common/components/ui/accordion";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Calendar1 } from "lucide-react";
import { useDebouncedRange } from "@/common/hooks/useDebouncedRange";
import { useDraftState } from "@/common/hooks/useDraftState";
import { useCatalogFilters } from "../../car-catalog.hooks";
import { getRangeFilters, rangeFilterHandlers } from "../carFilterRanges";

// Los campos son un borrador de la URL: arrancan con su valor y vuelven a él cuando cambia (quitar o limpiar).
export function YearFilter() {
  const { filters, setFilter } = useCatalogFilters();
  const currentYear = new Date().getFullYear();
  const [minYear, setMinYear] = useDraftState(filters.minYear?.toString() || "1990");
  const [maxYear, setMaxYear] = useDraftState(filters.maxYear?.toString() || currentYear.toString());
  const { validateMin: debouncedValidateMinYear, validateMax: debouncedValidateMaxYear } = useDebouncedRange({
    min: minYear,
    max: maxYear,
    setMin: setMinYear,
    setMax: setMaxYear,
    ...rangeFilterHandlers(getRangeFilters(currentYear).year, setFilter),
  });
  return (
    <AccordionItem value="año">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <Calendar1 className="h-5 w-5" />
          <span>Año</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4 p-1">
            <div>
              <Label htmlFor="min-year">Desde</Label>
              <Input
                id="min-year"
                type="number"
                max={currentYear}
                value={minYear}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setMinYear(e.target.value);
                  debouncedValidateMinYear(e.target.value);
                }}
              />
            </div>
            <div>
              <Label htmlFor="max-year">Hasta</Label>
              <Input
                id="max-year"
                type="number"
                value={maxYear}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setMaxYear(e.target.value);
                  debouncedValidateMaxYear(e.target.value);
                }}
              />
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
