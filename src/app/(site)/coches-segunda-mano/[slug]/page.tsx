import type { Metadata } from "next";
import { Suspense } from "react";
import { CarDetailContainer, CarDetailSkeleton, getCarDetailMetadata } from "@/pods/car-detail";

// Exclusión deliberada de Cache Components (Fase 4: generateStaticParams + 'use cache' + cacheTag): sin
// generateStaticParams la ruta no se conoce al prerenderizar y `usePathname()` del Navbar (layout compartido)
// bloquearía. Envolver el Navbar en <Suspense> lo sacaría del HTML de todas las páginas públicas (sin JS no se ve).
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/coches-segunda-mano/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return getCarDetailMetadata(slug);
}

export default async function CarPage({
  params,
}: PageProps<"/coches-segunda-mano/[slug]">) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 mt-16">
        <Suspense fallback={<CarDetailSkeleton />}>
          <CarDetailContainer slug={slug} />
        </Suspense>
      </div>
    </div>
  );
}
