import Link from "next/link";
import type { Route } from "next";
import CarCardGrid from "@/common/components/CarCardGrid";
import { CarCardSkeleton } from "@/common/components/CarCardSkeleton";
import { Pagination } from "@/common/components/Pagination";
import { buttonVariants } from "@/common/components/ui/button";
import type { CatalogCar, CatalogFacets, FiltersData } from "./car-catalog.vm";
import type { CatalogSort } from "./car-catalog.sort";
import { countActiveFilters } from "./car-catalog.filters";
import { CATALOG_PAGE_SIZE } from "./car-catalog.query";
import { buildCatalogHref } from "./car-catalog.url";
import CarCardList from "./components/CarCardList";
import { CarCardSkeletonList } from "./components/skeleton/CarCardSkeletonList";
import { CatalogShell } from "./components/CatalogShell";
import { CatalogResults } from "./components/CatalogResults";
import { FiltersButton, SortSelect, ViewToggle } from "./components/CatalogToolbar";

export interface CarCatalogProps {
  /** Coches de la página pedida, ya filtrados y ordenados en el servidor. */
  cars: CatalogCar[];
  /** Coches que cumplen los filtros, en todas las páginas (AC-3). */
  total: number;
  page: number;
  filters: FiltersData;
  sort: CatalogSort;
  facets: CatalogFacets;
}

const GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-1";
const LIST = "space-y-4 px-1";
const SKELETONS = Array.from({ length: 6 }, (_, i) => i);

// Presentación del catálogo en el servidor: cabecera, contador, tarjetas, estado vacío y paginación son HTML.
// Las islas (CatalogShell con los filtros, conmutador de vista, botón de filtros, orden y CatalogResults con el
// skeleton) reciben lo de servidor como `children` o props y leen la URL como única fuente de verdad.
export function CarCatalog({ cars, total, page, filters, sort, facets }: CarCatalogProps) {
  // Los enlaces de página bajan al principio de los resultados (también sin JavaScript).
  const pageHref = (n: number) => `${buildCatalogHref(filters, sort, n)}#resultados` as Route;
  const empty =
    cars.length === 0 ? (
      <NoResults
        total={total}
        clearHref={countActiveFilters(filters) > 0 ? buildCatalogHref({}, sort) : null}
        firstPageHref={pageHref(1)}
      />
    ) : null;

  return (
    <CatalogShell
      facets={facets}
      total={total}
      heading={
        // Los enlaces de página bajan aquí, al principio de los resultados (como antes, con el h1 a la vista).
        <div id="resultados" className="scroll-mt-24">
          <h1 className="text-2xl lg:text-3xl font-bold">Concesionario de coches de segunda mano, ocasión y km 0</h1>
        </div>
      }
    >
      <section className="flex-1 lg:col-start-2">
        {/* La barra se pega justo debajo de la navbar: 50 px en móvil y 80 px desde 768 px. */}
        <div className="sticky top-[50px] md:top-20 bg-background py-4 mb-8 z-20">
          <div className="flex flex-col-reverse sm:flex-row gap-4 justify-between items-center">
            <div role="status" className="w-full">
              <h2 className="text-md md:text-lg lg:text-xl xl:text-2xl font-bold">
                Se han encontrado {total} vehículo(s)
              </h2>
            </div>
            <div className="flex items-center gap-4 w-full justify-end">
              <ViewToggle />
              <FiltersButton />
              <SortSelect />
            </div>
          </div>
        </div>

        <CatalogResults
          list={empty ?? <div className={LIST}>{cars.map((car) => <CarCardList key={car.id} car={car} />)}</div>}
          grid={empty ?? <div className={GRID}>{cars.map((car) => <CarCardGrid key={car.id} car={car} />)}</div>}
          listSkeleton={<div className={LIST}>{SKELETONS.map((i) => <CarCardSkeletonList key={i} />)}</div>}
          gridSkeleton={<div className={GRID}>{SKELETONS.map((i) => <CarCardSkeleton key={i} />)}</div>}
        />
        <Pagination currentPage={page} totalPages={Math.ceil(total / CATALOG_PAGE_SIZE)} pageHref={pageHref} />
      </section>
    </CatalogShell>
  );
}

interface NoResultsProps {
  total: number;
  /** Enlace para quitar los filtros, o `null` si no hay ninguno (AC-7). */
  clearHref: Route | null;
  firstPageHref: Route;
}

function NoResults({ total, clearHref, firstPageHref }: NoResultsProps) {
  const action =
    total > 0
      ? { href: firstPageHref, label: "Ir a la primera página" }
      : clearHref && { href: clearHref, label: "Limpiar filtros" };
  return (
    <div className="text-center py-12">
      <h3 className="text-xl font-medium mb-2">
        {total > 0 ? "No hay vehículos en esta página" : "No se encontraron vehículos"}
      </h3>
      <p className="text-muted-foreground">
        {total > 0
          ? "La página que buscas ya no existe con estos filtros."
          : "Intenta cambiar los filtros de búsqueda para ver más resultados."}
      </p>
      {action && (
        <Link href={action.href} className={buttonVariants({ variant: "outline", className: "mt-6 h-11" })}>
          {action.label}
        </Link>
      )}
    </div>
  );
}
