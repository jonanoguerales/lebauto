import { Skeleton } from "@/common/components/ui/skeleton";

// Misma retícula que car-detail.component.tsx (galería + columna de contacto).
export function CarDetailSkeleton() {
  return (
    <div className="grid lg:grid-cols-[2fr_1fr] gap-8 animate-pulse">
      <div>
        <Skeleton className="h-[400px] md:h-[500px] w-full rounded-lg mb-2" />
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-md" />
          ))}
        </div>
      </div>

      <div>
        <Skeleton className="h-[300px] w-full rounded-lg mb-6" />
        <Skeleton className="h-[400px] w-full rounded-lg mb-6" />
        <Skeleton className="h-[150px] w-full rounded-lg" />
      </div>
    </div>
  );
}
