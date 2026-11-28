import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ChargerDetailContainer,
  ChargerDetailSkeleton,
  getChargerDetailMetadata,
} from "@/pods/charger-detail";

// Exclusión deliberada de Cache Components (Fase 4: generateStaticParams + 'use cache' + cacheTag): sin
// generateStaticParams la ruta no se conoce al prerenderizar y `usePathname()` del Navbar (layout compartido)
// bloquearía. Envolver el Navbar en <Suspense> lo sacaría del HTML de todas las páginas públicas (sin JS no se ve).
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/cargadores/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return getChargerDetailMetadata(slug);
}

export default async function ChargerDetailPage({
  params,
}: PageProps<"/cargadores/[slug]">) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 mt-16 md:mt-24">
        <Suspense fallback={<ChargerDetailSkeleton />}>
          <ChargerDetailContainer slug={slug} />
        </Suspense>
      </div>
    </div>
  );
}