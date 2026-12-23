import { Skeleton } from "@/common/components/ui/skeleton";

const NAV_ITEMS = 4;

// Shell estático del dashboard mientras DashboardGate comprueba la sesión (D-22): misma forma que DashboardLayout
// (barra superior en móvil, barra lateral de w-64 en escritorio y zona principal con p-6). No pinta enlaces ni
// datos: hasta que pase la comprobación no se sabe si el usuario puede ver el dashboard. Todo es aria-hidden.
export function DashboardFrameSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-screen overflow-hidden">
      <div className="fixed top-0 left-0 z-40 flex w-full items-center justify-between border-b bg-background p-4 md:hidden">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="size-11" />
      </div>
      <div className="hidden md:flex md:h-screen md:w-64 md:flex-col md:border-r">
        <div className="border-b p-6">
          <Skeleton className="h-8 w-28" />
        </div>
        <div className="flex-1 space-y-1 px-4 py-6">
          {Array.from({ length: NAV_ITEMS }, (_, i) => (
            <div key={i} className="flex h-11 items-center gap-3 px-3">
              <Skeleton className="size-5" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
        <div className="border-t p-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-4 h-11 w-full" />
        </div>
      </div>
      <div className="flex-1 bg-background p-6 pt-24 md:pt-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-2 h-6 w-80 max-w-full" />
      </div>
    </div>
  );
}
