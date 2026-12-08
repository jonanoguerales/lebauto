"use client";

import Link from "next/link";
import type { Route } from "next";
import { useViewStore } from "../car-catalog.store";
import type { CatalogCar } from "../car-catalog.vm";
import CarCardGrid from "@/common/components/CarCardGrid";
import { CarCardSkeleton } from "@/common/components/CarCardSkeleton";
import { buttonVariants } from "@/common/components/ui/button";
import CarCardList from "./CarCardList";
import { CarCardSkeletonList } from "./skeleton/CarCardSkeletonList";

interface CarListProps {
  cars: CatalogCar[];
  total: number;
  /** El servidor está preparando otra página (cambio de filtro u orden): skeleton encima del listado (AC-8). */
  isPending: boolean;
  /** Enlace para quitar los filtros, o `null` si no hay ninguno (AC-7). */
  clearHref: Route | null;
  firstPageHref: Route;
}

const GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-1";
const LIST = "space-y-4 px-1";

// El skeleton se pinta encima del listado anterior, que conserva el alto: sin saltos mientras llega la respuesta.
export default function CarList({ cars, total, isPending, clearHref, firstPageHref }: CarListProps) {
  const { view } = useViewStore();
  const Card = view === "grid" ? CarCardGrid : CarCardList;
  const Skeleton = view === "grid" ? CarCardSkeleton : CarCardSkeletonList;

  return (
    <div className="relative">
      {/* `isolate`: las insignias de las tarjetas (z-10) se quedan debajo del skeleton. */}
      <div inert={isPending} className="isolate">
        {cars.length === 0 ? (
          <NoResults total={total} clearHref={clearHref} firstPageHref={firstPageHref} />
        ) : (
          <div className={view === "grid" ? GRID : LIST}>
            {cars.map((car) => (
              <Card key={car.id} car={car} />
            ))}
          </div>
        )}
      </div>
      {isPending && (
        <div aria-hidden="true" inert className="absolute inset-0 overflow-hidden bg-background animate-appear-delayed">
          <div className={view === "grid" ? GRID : LIST}>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NoResults({ total, clearHref, firstPageHref }: Omit<CarListProps, "cars" | "isPending">) {
  const action = total > 0 ? { href: firstPageHref, label: "Ir a la primera página" } : clearHref && { href: clearHref, label: "Limpiar filtros" };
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
