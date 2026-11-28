import { Sidebar } from "./components/Sidebar";

// Marco del dashboard: barra lateral y el único `<main>` de la página.
// La comprobación de administrador en el servidor llega en T-17.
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
