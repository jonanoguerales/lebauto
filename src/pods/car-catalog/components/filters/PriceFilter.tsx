"use client";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/common/components/ui/accordion";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { DollarSign } from "lucide-react";
import { useDebouncedRange } from "@/common/hooks/useDebouncedRange";
import { useDraftState } from "@/common/hooks/useDraftState";
import { useCatalogFilters } from "../../car-catalog.hooks";
import { getRangeFilters, rangeFilterHandlers } from "../carFilterRanges";
import { PRICE_RANGE_DEFAULT } from "../../car-catalog.filters";

// Los campos son un borrador de la URL: arrancan con su valor y vuelven a él cuando cambia (quitar o limpiar).
export function PriceFilter() {
  const { filters, setFilter } = useCatalogFilters();
  const [minPrice, setMinPrice] = useDraftState(String(filters.minPrice || PRICE_RANGE_DEFAULT.min));
  const [maxPrice, setMaxPrice] = useDraftState(String(filters.maxPrice || PRICE_RANGE_DEFAULT.max));
  const { validateMin: debouncedValidateMinPrice, validateMax: debouncedValidateMaxPrice } = useDebouncedRange({
    min: minPrice,
    max: maxPrice,
    setMin: setMinPrice,
    setMax: setMaxPrice,
    ...rangeFilterHandlers(getRangeFilters(new Date().getFullYear()).price, setFilter),
  });
  return (
    <AccordionItem value="precio">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          <span>Precio</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4 p-1">
            <div>
              <Label htmlFor="min-price">Mínimo</Label>
              <Input
                id="min-price"
                type="number"
                value={minPrice}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  debouncedValidateMinPrice(e.target.value);
                }}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="max-price">Máximo</Label>
              <Input
                id="max-price"
                type="number"
                value={maxPrice}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  debouncedValidateMaxPrice(e.target.value);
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
