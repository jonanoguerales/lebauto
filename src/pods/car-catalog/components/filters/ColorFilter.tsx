"use client";

import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { Palette } from "lucide-react";
import type { CATALOG_VALUES } from "@/common/helpers/catalog-search";
import type { CatalogFacets } from "../../car-catalog.vm";
import { FilterCheckboxGroup } from "./FilterFields";

const catalogColors: Record<(typeof CATALOG_VALUES.color)[number], string> = {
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
const colorMap: Record<string, string> = catalogColors;

export function ColorFilter({ facets }: { facets: CatalogFacets }) {
  return (
    <AccordionItem value="color">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5" aria-hidden="true" />
          <span>Color</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <FilterCheckboxGroup
          filterKey="color"
          legend="Color"
          hideLegend
          className="py-2"
          options={facets.colors.map((color) => ({
            value: color,
            label: (
              <>
                {/* Muestra decorativa: el nombre del color ya está en la etiqueta. */}
                <span
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0 rounded-full border border-gray-300"
                  style={{ backgroundColor: colorMap[color] ?? "#ccc" }}
                />
                {color}
              </>
            ),
          }))}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
