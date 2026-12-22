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
import { NAV_ITEMS } from "./nav-items";
import { NavbarLink } from "./NavbarLink";
import { NavbarShell } from "./NavbarShell";

// Navbar de las páginas públicas. Componente de servidor: el logo, los enlaces y los botones de contacto van en
// el HTML; `NavbarShell` (isla) solo añade el estado de scroll, el botón y el panel del menú móvil.
export function Navbar() {
  return (
    <NavbarShell logo={<Logo />}>
      {/* El logo solo se ve al hacer scroll (`data-scrolled` en el <nav>). */}
      <Link href="/" className="hidden text-2xl font-bold group-data-scrolled/nav:block">
        <Logo eager />
      </Link>

      {/* Menú de escritorio */}
      <div className="hidden items-center gap-x-4 text-sm md:flex lg:gap-x-6">
        {NAV_ITEMS.map((item) => (
          <NavbarLink key={item.href} item={item} underline={item.href !== "/"} />
        ))}
      </div>

      <div className="ml-4 flex items-center gap-x-2">
        <TooltipProvider delayDuration={0}>
          <ContactButton href="tel:+34600000000" label="Llamar ahora">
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

function Logo({ eager = false }: { eager?: boolean }) {
  return (
    <Image
      src="/logo.webp"
      alt="Logo Lebauto"
      width={80}
      height={80}
      loading={eager ? "eager" : undefined}
      className="h-auto w-[50px] md:w-[70px]"
    />
  );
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
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild size="icon-lg" variant="ghost">
          <a
            href={href}
            aria-label={label}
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
