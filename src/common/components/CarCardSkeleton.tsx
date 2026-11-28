"use client";

import { Skeleton } from "@/common/components/ui/skeleton";

// Skeleton de la tarjeta en cuadrícula: lo comparten el catálogo y la portada (como CarCardGrid).
export function CarCardSkeleton() {
  return (
    <div className="bg-card rounded-lg border shadow-xs animate-pulse">
      <div className="relative">
        <Skeleton className="h-48 w-full rounded-t-lg" />
      </div>
      <div className="p-4">
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-4" />

        <div className="grid grid-cols-2 gap-2 mb-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-3 w-20 mb-1" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-4">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between items-baseline mb-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  );
}
