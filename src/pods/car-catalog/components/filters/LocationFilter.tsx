"use client";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/common/components/ui/accordion";
import { Checkbox } from "@/common/components/ui/checkbox";
import { Label } from "@/common/components/ui/label";
import { MapPin } from "lucide-react";
import { useCatalogFilters } from "../../car-catalog.hooks";
import type { CatalogCar } from "../../car-catalog.vm";
import { getUniqueLocations } from "../../car-catalog.filters";

export function LocationFilter({ allCars }: { allCars: CatalogCar[] }) {
  const { filters, setFilter, removeFilter } = useCatalogFilters();
  const uniqueLocations = getUniqueLocations(allCars);

  const handleLocationChange = (location: string, checked: boolean) => {
    if (checked) setFilter("location", location);
    else removeFilter("location", location);
  };

  return (
    <AccordionItem value="ubicacion" className="mb-4">
    <AccordionTrigger className="py-3">
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5" />
        <span>Ubicación</span>
      </div>
    </AccordionTrigger>
    <AccordionContent>
      <div className="space-y-2 py-2">
        {uniqueLocations.map((location) => (
          <div key={location} className="flex items-center space-x-2">
            <Checkbox
              id={`location-${location}`}
              checked={filters.location?.includes(location) || false}
              onCheckedChange={(checked) =>
                handleLocationChange(location, checked === true)
              }
            />
            <Label htmlFor={`location-${location}`}>{location}</Label>
          </div>
        ))}
      </div>
    </AccordionContent>
  </AccordionItem>
  );
}
