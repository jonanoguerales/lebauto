import { AuthButton } from "./components/AuthButton";
import { Sidebar } from "./components/Sidebar";

// Marco del dashboard: barra lateral y el único `<main>` de la página.
// Solo lo pinta DashboardGate, después de comprobar que el usuario es administrador; `email` es el de ese usuario.
export function DashboardLayout({ email, children }: { email?: string; children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar account={<AuthButton email={email} />} />
      <main className="flex-1 overflow-y-auto bg-background p-6">
        {children}
      </main>
    </div>
  );
}
