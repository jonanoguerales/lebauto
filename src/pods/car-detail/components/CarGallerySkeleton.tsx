import { Skeleton } from "@/common/components/ui/skeleton";

// Galería sin imágenes: skeleton con la forma de la imagen principal y la tira de miniaturas.
export function CarGallerySkeleton() {
  return (
    <div className="mb-8">
      <Skeleton className="h-[200px] xxs:h-[250px] xs:h-[300px] sm:h-[400px] md:h-[500px] w-full rounded-lg" />
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 mt-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}
