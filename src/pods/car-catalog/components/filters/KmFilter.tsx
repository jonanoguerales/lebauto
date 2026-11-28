"use client";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/common/components/ui/accordion";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Gauge } from "lucide-react";
import { useDebouncedRange } from "@/common/hooks/useDebouncedRange";
import { useResettableState } from "@/common/hooks/useResettableState";
import { useFilterStore } from "../../car-catalog.store";
import type { FilterResets } from "../../car-catalog.filters";
import { getRangeFilters, rangeFilterHandlers } from "../carFilterRanges";

export function KmFilter({ resets }: { resets: FilterResets }) {
  const { filters, setFilter } = useFilterStore();
  const [minKm, setMinKm] = useResettableState(filters.minKm?.toString() || "0", "0", resets.km);
  const [maxKm, setMaxKm] = useResettableState(filters.maxKm?.toString() || "500000", "500000", resets.km);
  const { validateMin: debouncedValidateMinKm, validateMax: debouncedValidateMaxKm } = useDebouncedRange({
    min: minKm,
    max: maxKm,
    setMin: setMinKm,
    setMax: setMaxKm,
    ...rangeFilterHandlers(getRangeFilters(new Date().getFullYear()).km, setFilter),
  });
  return (
    <AccordionItem value="km">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <Gauge className="h-5 w-5" />
          <span>Kilómetros</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4 p-1">
            <div>
              <Label htmlFor="min-km">Desde</Label>
              <Input
                id="min-km"
                type="number"
                value={minKm}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setMinKm(e.target.value);
                  debouncedValidateMinKm(e.target.value);
                }}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="max-km">Hasta</Label>
              <Input
                id="max-km"
                type="number"
                value={maxKm}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setMaxKm(e.target.value);
                  debouncedValidateMaxKm(e.target.value);
                }}
                className="mt-1"
              />
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
