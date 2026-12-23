"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { clsx } from "clsx";
import { MobileMenuDialog, type MenuState } from "./MobileMenuDialog";

const MENU_ID = "mobile-menu";
const SCROLL_THRESHOLD = 50;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const getScrolled = () => window.scrollY > SCROLL_THRESHOLD;
const getServerScrolled = () => false;

// Isla del navbar: estado de scroll (fondo blanco y logo), botón del menú móvil y su panel.
// El contenido de servidor (logo, enlaces, contacto) llega como `children`.
export function NavbarShell({ logo, children }: { logo: React.ReactNode; children: React.ReactNode }) {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(subscribeToScroll, getScrolled, getServerScrolled);
  const [menu, setMenu] = useState<MenuState>("closed");
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const requestClose = () => setMenu((current) => (current === "open" ? "closing" : current));

  // Al navegar se cierra el menú móvil: se ajusta el estado durante el render cuando cambia la ruta.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (menu === "open") setMenu("closing");
  }

  const transparent = pathname === "/" && !scrolled;

  return (
    <>
      <nav
        id="main-navbar"
        aria-label="Principal"
        data-scrolled={scrolled || undefined}
        data-transparent={transparent || undefined}
        className={clsx(
          "group/nav fixed inset-x-0 top-0 z-30 motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-300",
          // Con el menú abierto el navbar se oculta (el panel tiene su propio botón de cerrar).
          menu === "open" && "hidden",
          transparent ? "bg-transparent text-white" : "bg-white text-black",
          scrolled && "shadow-md",
        )}
      >
        <div className="container mx-auto flex h-[50px] items-center md:h-20">
          {children}
          {/* Sin JavaScript (o antes de hidratar) el botón abre el <dialog> con Invoker Commands; con JavaScript se
              cancela esa acción nativa y manda el estado de React, que añade las animaciones. Sin JavaScript y sin Invoker
              Commands no hace nada: los mismos enlaces están en el pie (NoScriptNav). */}
          <button
            ref={menuButtonRef}
            type="button"
            command="show-modal"
            commandfor={MENU_ID}
            onClick={(event) => {
              event.preventDefault();
              setMenu("open");
            }}
            aria-label="Abrir menú"
            aria-haspopup="dialog"
            aria-expanded={menu === "open"}
            aria-controls={MENU_ID}
            className="ml-2 flex size-11 items-center justify-center rounded-md hover:bg-gray-200 group-data-transparent/nav:hover:bg-white/10 lg:hidden motion-safe:transition-colors"
          >
            <Menu aria-hidden="true" className="size-6" />
          </button>
        </div>
      </nav>

      <MobileMenuDialog
        id={MENU_ID}
        state={menu}
        pathname={pathname}
        logo={logo}
        returnFocusTo={menuButtonRef}
        onRequestClose={requestClose}
        onClosed={() => setMenu("closed")}
        onOpenedWithoutScript={() => setMenu("open")}
      />
    </>
  );
}
