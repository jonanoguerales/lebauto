import type { Metadata } from "next";
import { CarDetailContainer, getCarDetailMetadata, getCarStaticParams } from "@/pods/car-detail";

// Ficha entera estática: los slugs del build se prerenderizan y uno nuevo se renderiza completo en su primera
// visita (sin enviar antes un shell con fallback) y queda cacheado. Así notFound() llega con estado HTTP 404.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return getCarStaticParams();
}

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
        <CarDetailContainer slug={slug} />
      </div>
    </div>
  );
}
