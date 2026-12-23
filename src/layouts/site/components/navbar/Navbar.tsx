import Image from "next/image";
import Link from "next/link";
import { MessageSquare, Phone } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/common/components/ui/tooltip";
import { mainPhoneHref } from "@/core/business/locations";
import { NAV_ITEMS } from "./nav-items";
import { NavbarLink } from "./NavbarLink";
import { NavbarShell } from "./NavbarShell";

// Navbar de las páginas públicas. Componente de servidor: el logo, los enlaces y los botones de contacto van en
// el HTML; `NavbarShell` (isla) solo añade el estado de scroll, el botón y el panel del menú móvil.
// Al hacer scroll solo cambian colores y la visibilidad del logo: su hueco está siempre reservado y los enlaces y
// el contacto van siempre a la derecha (`ml-auto`), así que nada se desplaza (CLS 0).
export function Navbar() {
  return (
    <NavbarShell logo={<Logo />}>
      {/* El logo solo se ve al hacer scroll (`data-scrolled` en el <nav>); oculto no se enfoca ni se anuncia. */}
      <Link href="/" className="invisible shrink-0 group-data-scrolled/nav:visible">
        <Logo />
      </Link>

      {/* Menú de escritorio desde 1024 px: a 768 px los seis enlaces no caben en una línea junto al logo. */}
      <div className="ml-auto hidden items-center gap-x-6 text-sm lg:flex">
        {NAV_ITEMS.map((item) => (
          <NavbarLink key={item.href} item={item} underline={item.href !== "/"} />
        ))}
      </div>

      <div className="ml-auto flex items-center gap-x-2 lg:ml-4">
        <TooltipProvider delayDuration={0}>
          <ContactButton href={mainPhoneHref} label="Llamar ahora">
            <Phone aria-hidden="true" className="h-5 w-5" />
          </ContactButton>
          <ContactButton href="https://wa.me/34600000000" label="Contactar por WhatsApp" external>
            <MessageSquare aria-hidden="true" className="h-5 w-5" />
          </ContactButton>
        </TooltipProvider>
      </div>
    </NavbarShell>
  );
}

// Sin prioridad de carga: el logo no es el LCP de ninguna ruta (en el navbar está oculto hasta hacer scroll y en el
// menú móvil solo se ve al abrirlo), así que va en diferido y sin <link rel="preload"> (MWG · optimize-image-priority).
function Logo() {
  return <Image src="/logo.webp" alt="Logo Lebauto" width={80} height={80} className="h-auto w-[50px] md:w-[70px]" />;
}

function ContactButton({
  href,
  label,
  external = false,
  children,
}: {
  href: string;
  label: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  // Un solo elemento interactivo (<a> de 44 px). Si abre otra pestaña, el nombre accesible lo avisa; el tooltip
  // repite la parte visible del nombre.
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild size="icon" variant="ghost">
          <a
            href={href}
            aria-label={external ? `${label} (se abre en una pestaña nueva)` : label}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {children}
          </a>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  );
}
