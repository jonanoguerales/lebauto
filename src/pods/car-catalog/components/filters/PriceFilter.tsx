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
import { useResettableState } from "@/common/hooks/useResettableState";
import { useFilterStore } from "../../car-catalog.store";
import type { FilterResets } from "../../car-catalog.filters";
import { getRangeFilters, rangeFilterHandlers } from "../carFilterRanges";

export function PriceFilter({ resets }: { resets: FilterResets }) {
  const { filters, setFilter } = useFilterStore();
  const [minPrice, setMinPrice] = useResettableState(filters.minPrice?.toString() || "0", "0", resets.price);
  const [maxPrice, setMaxPrice] = useResettableState(
    filters.maxPrice?.toString() || "100000",
    "100000",
    resets.price
  );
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
