import { Skeleton } from "@/common/components/ui/skeleton";
import { Card, CardContent } from "@/common/components/ui/card";

// Skeleton de ChargerCard con su misma forma: lo usa la portada mientras carga sus cargadores.
export function ChargerCardSkeleton() {
  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <Skeleton className="relative w-full h-56 rounded-t-lg" />
      <CardContent className="p-5 flex flex-col grow">
        <Skeleton className="h-6 w-3/4 mb-2" /> 
        <Skeleton className="h-4 w-1/2 mb-3" />
        
        <div className="flex items-center text-sm text-muted-foreground mb-3">
          <Skeleton className="h-4 w-4 mr-1.5 rounded-full" />
          <Skeleton className="h-4 w-16" />
          <span className="mx-1.5">|</span>
          <Skeleton className="h-4 w-4 mr-1.5 rounded-full" />
          <Skeleton className="h-4 w-20" />
        </div>

        <Skeleton className="h-4 w-full mb-1" /> 
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-2/3 mb-4" /> 
        
        <div className="mb-4">
          <Skeleton className="h-3 w-1/3 mb-1.5" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
        </div>
        
        <div className="mt-auto pt-4 border-t">
          <div className="flex justify-between items-center">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-6 w-1/3" />
          </div>
          <Skeleton className="h-3 w-1/2 text-right mt-1 ml-auto" />
        </div>
      </CardContent>
    </Card>
  );
}
