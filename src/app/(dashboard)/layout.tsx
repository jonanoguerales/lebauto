import { Suspense } from "react";
import { DashboardFrameSkeleton, DashboardGate } from "@/layouts/dashboard/server";

// La guarda lee la sesión (cookies): va dentro de <Suspense> para que el marco vacío quede en el shell estático.
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardFrameSkeleton />}>
      <DashboardGate>{children}</DashboardGate>
    </Suspense>
  );
}
