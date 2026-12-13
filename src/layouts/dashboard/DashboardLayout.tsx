import { Sidebar } from "./components/Sidebar";

// Marco del dashboard: barra lateral y el único `<main>` de la página.
// Solo lo pinta DashboardGate, después de comprobar que el usuario es administrador.
export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-background p-6">
        {children}
      </main>
    </div>
  );
}
