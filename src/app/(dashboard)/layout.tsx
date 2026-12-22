import { Suspense } from "react";
import { Toaster } from "@/common/components/ui/sonner";
import { DashboardFrameSkeleton, DashboardGate } from "@/layouts/dashboard/server";

// La guarda lee la sesión (cookies): va dentro de <Suspense> para que el marco vacío quede en el shell estático.
export default function Layout({ children }: { children: React.ReactNode }) {
  // El Toaster de los avisos del CRUD va fuera de <Suspense>, en el shell estático (T-20a: ya no está en el raíz).
  return (
    <>
      <Suspense fallback={<DashboardFrameSkeleton />}>
        <DashboardGate>{children}</DashboardGate>
      </Suspense>
      <Toaster />
    </>
  );
}
