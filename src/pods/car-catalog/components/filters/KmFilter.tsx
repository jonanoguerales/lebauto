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
import { useDraftState } from "@/common/hooks/useDraftState";
import { useCatalogFilters } from "../../car-catalog.hooks";
import { getRangeFilters, rangeFilterHandlers } from "../carFilterRanges";

// Los campos son un borrador de la URL: arrancan con su valor y vuelven a él cuando cambia (quitar o limpiar).
export function KmFilter() {
  const { filters, setFilter } = useCatalogFilters();
  const [minKm, setMinKm] = useDraftState(filters.minKm?.toString() || "0");
  const [maxKm, setMaxKm] = useDraftState(filters.maxKm?.toString() || "500000");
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
