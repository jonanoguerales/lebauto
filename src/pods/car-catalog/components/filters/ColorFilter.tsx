"use client";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/common/components/ui/accordion";
import { Checkbox } from "@/common/components/ui/checkbox";
import { Label } from "@/common/components/ui/label";
import { Palette } from "lucide-react";
import { useCatalogFilters } from "../../car-catalog.hooks";
import type { CatalogCar } from "../../car-catalog.vm";
import { getUniqueColors } from "../../car-catalog.filters";

const colorMap: Record<string, string> = {
  Amarillo: "#FFD700",
  Azul: "#0000FF",
  Beige: "#F5F5DC",
  Blanco: "#FFFFFF",
  Granate: "#800000",
  "Gris / Plata": "#C0C0C0",
  Marrón: "#8B4513",
  Naranja: "#FFA500",
  Negro: "#000000",
  "Rojo": "#FF0000",
  Rosa: "#FFC0CB",
  Verde: "#008000",
  "Violeta / Lila": "#8F00FF",
};

export function ColorFilter({ allCars }: { allCars: CatalogCar[] }) {
  const { filters, setFilter, removeFilter } = useCatalogFilters();
  const uniqueColors = getUniqueColors(allCars);

  const handleColorChange = (color: string, checked: boolean) => {
    if (checked) setFilter("color", color);
    else removeFilter("color", color);
  };

  return (
    <AccordionItem value="color">
    <AccordionTrigger className="py-3">
      <div className="flex items-center gap-2">
        <Palette className="h-5 w-5" />
        <span>Color</span>
      </div>
    </AccordionTrigger>
    <AccordionContent>
      <div className="space-y-2 py-2">
        {uniqueColors.map((color) => (
          <div key={color} className="flex items-center space-x-2">
            <Checkbox
              id={`color-${color}`}
              checked={filters.color?.includes(color) || false}
              onCheckedChange={(checked) =>
                handleColorChange(color, checked === true)
              }
            />
            <div
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ backgroundColor: colorMap[color] ?? "#ccc" }}
              />
            <Label htmlFor={`color-${color}`}>{color}</Label>
          </div>
        ))}
      </div>
    </AccordionContent>
  </AccordionItem>
  );
}
