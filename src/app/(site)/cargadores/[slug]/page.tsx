import type { Metadata } from "next";
import {
  ChargerDetailContainer,
  getChargerDetailMetadata,
  getChargerStaticParams,
} from "@/pods/charger-detail";

// Ficha entera estática: los slugs del build se prerenderizan y uno nuevo se renderiza completo en su primera
// visita (sin enviar antes un shell con fallback) y queda cacheado. Así notFound() llega con estado HTTP 404.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return getChargerStaticParams();
}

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
        <ChargerDetailContainer slug={slug} />
      </div>
    </div>
  );
}
