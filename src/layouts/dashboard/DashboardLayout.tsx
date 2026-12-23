import { AuthButton } from "./components/AuthButton";
import { Sidebar } from "./components/Sidebar";

// Marco del dashboard: barra lateral y el único `<main>` de la página.
// Solo lo pinta DashboardGate, después de comprobar que el usuario es administrador; `email` es el de ese usuario.
export function DashboardLayout({ email, children }: { email?: string; children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Salta la barra lateral, como en las páginas públicas. */}
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Sidebar account={<AuthButton email={email} />} />
      {/* `pt-24` en móvil: la barra superior es fija y taparía el título y el botón de cada página. */}
      <main id="contenido" tabIndex={-1} className="flex-1 overflow-y-auto bg-background p-6 pt-24 md:pt-6 focus:outline-none">
        {children}
      </main>
    </div>
  );
}
