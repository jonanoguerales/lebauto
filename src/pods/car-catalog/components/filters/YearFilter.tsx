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
import { useResettableState } from "@/common/hooks/useResettableState";
import { useFilterStore } from "../../car-catalog.store";
import type { FilterResets } from "../../car-catalog.filters";
import { getRangeFilters, rangeFilterHandlers } from "../carFilterRanges";

export function YearFilter({ resets }: { resets: FilterResets }) {
  const { filters, setFilter } = useFilterStore();
  const currentYear = new Date().getFullYear();
  const [minYear, setMinYear] = useResettableState(filters.minYear?.toString() || "1990", "1990", resets.year);
  const [maxYear, setMaxYear] = useResettableState(
    filters.maxYear?.toString() || currentYear.toString(),
    currentYear.toString(),
    resets.year
  );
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
