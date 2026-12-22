"use client";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/common/components/ui/accordion";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { CarIcon, ChevronDown, ChevronRight, ListTodo, Search, X } from "lucide-react";
import { useId, useState } from "react";
import { useCatalogFilters } from "../../car-catalog.hooks";
import { filterBrandsBySearch, getAllModelsState } from "../../car-catalog.filters";
import type { CatalogFacets } from "../../car-catalog.vm";
import { FilterCheckbox } from "./FilterFields";

// El buscador y las marcas desplegadas son estado local; «Eliminar filtros» los reinicia remontando (`key`).
export function BrandModelFilter({ facets }: { facets: CatalogFacets }) {
  const { filters, setFilter, removeFilter } = useCatalogFilters();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedBrands, setExpandedBrands] = useState<Record<string, boolean>>({});
  const [showAllBrands, setShowAllBrands] = useState<boolean>(false);
  // Ids propios de cada panel: el lateral y el panel móvil montan a la vez su copia de los filtros.
  const id = useId();
  const brandListId = `${id}-brands`;

  const lowerSearch = searchTerm.toLowerCase();
  const { brands, modelsByBrand } = facets;
  const filteredBrands = filterBrandsBySearch(brands, modelsByBrand, searchTerm);
  const displayedBrands = showAllBrands ? filteredBrands : filteredBrands.slice(0, 6);
  const selectAllModelsState = getAllModelsState(filters, modelsByBrand);

  const handleBrandClick = (brand: string) => {
    setExpandedBrands((prev) => ({ ...prev, [brand]: !prev[brand] }));
  };

  const handleSelectAllModels = (brand: string, checked: boolean) => {
    if (checked) {
      modelsByBrand[brand].forEach((model) => {
        if (filters.model?.includes(model)) removeFilter("model", model);
      });
      if (!filters.brand?.includes(brand)) {
        setFilter("brand", brand);
      }
    } else {
      removeFilter("brand", brand);
      modelsByBrand[brand].forEach((model) => {
        if (filters.model?.includes(model)) removeFilter("model", model);
      });
    }
  };

  const handleModelChange = (model: string, brand: string, checked: boolean) => {
    if (checked) {
      if (filters.brand?.includes(brand)) {
        removeFilter("brand", brand);
      }
      setFilter("model", model);
    } else {
      removeFilter("model", model);
    }
  };

  return (
    <AccordionItem value="marca">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <div aria-hidden="true">
            <CarIcon className="h-5 w-5" />
            <ListTodo className="h-4 w-4 -mt-1 ml-[2px]" />
          </div>
          <span>Marca y modelo</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="p-3">
          <div className="relative mb-4">
            <Label htmlFor={`${id}-search`} className="sr-only">
              Buscar marca o modelo
            </Label>
            <Search aria-hidden="true" className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <Input
              id={`${id}-search`}
              placeholder="Buscar marca o modelo..."
              className="h-11 pl-10 pr-11"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-0 top-0 flex size-11 items-center justify-center text-gray-500 hover:text-gray-700"
                aria-label="Borrar búsqueda"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>

          <div id={brandListId} className="max-h-96 overflow-auto custom-scrollbar">
            {displayedBrands.map((brand, index) => {
              const autoExpand =
                searchTerm !== "" && modelsByBrand[brand].some((model) => model.toLowerCase().includes(lowerSearch));
              const isExpanded = autoExpand || expandedBrands[brand] || false;
              const panelId = `${id}-brand-${index}`;
              return (
                <div key={brand}>
                  {/* Desplegable (patrón disclosure): botón con aria-expanded que controla el grupo de modelos. */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => handleBrandClick(brand)}
                    className="flex min-h-11 w-full items-center gap-2 text-left font-medium hover:text-primary"
                  >
                    {isExpanded ? (
                      <ChevronDown aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <ChevronRight aria-hidden="true" className="h-4 w-4" />
                    )}
                    <span>{brand}</span>
                  </button>
                  <fieldset id={panelId} hidden={!isExpanded} className="ml-6 border-l-2 pl-4">
                    <legend className="sr-only">Modelos de {brand}</legend>
                    <FilterCheckbox
                      checked={selectAllModelsState[brand] || false}
                      onCheckedChange={(checked) => handleSelectAllModels(brand, checked)}
                    >
                      Todos los modelos
                    </FilterCheckbox>
                    {modelsByBrand[brand]?.map((model) => (
                      <FilterCheckbox
                        key={`${brand}-${model}`}
                        checked={filters.model?.includes(model) || false}
                        onCheckedChange={(checked) => handleModelChange(model, brand, checked)}
                      >
                        {model}
                      </FilterCheckbox>
                    ))}
                  </fieldset>
                </div>
              );
            })}
          </div>

          {filteredBrands.length > 6 && (
            <Button
              variant="link"
              className="mt-4 h-11 w-full text-center"
              aria-expanded={showAllBrands}
              aria-controls={brandListId}
              onClick={() => setShowAllBrands(!showAllBrands)}
            >
              {showAllBrands ? "Ver menos" : "Ver todas las marcas"}
            </Button>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
