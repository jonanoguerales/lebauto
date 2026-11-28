import type { Metadata } from "next";
import { Suspense } from "react";
import { CarCatalogContainer, CatalogPageSkeleton } from "@/pods/car-catalog";

export const metadata: Metadata = {
  title: "Coches de segunda mano - Concesionario",
  description:
    "Explora nuestra amplia selección de vehículos de segunda mano, de ocasión y km 0.",
};

export default function CatalogPage({ searchParams }: PageProps<"/coches-segunda-mano">) {
  return (
    <div>
      <Suspense fallback={<CatalogPageSkeleton />}>
        <CarCatalogContainer searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
