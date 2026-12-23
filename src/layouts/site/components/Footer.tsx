import type { Route } from "next";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { mainLocation, mainPhoneHref } from "@/core/business/locations";
import { FacebookIcon, InstagramIcon, TwitterIcon } from "./SocialIcons";
import { JSX } from "react";
import { NoScriptNav } from "./navbar/NoScriptNav";

// Objetivo táctil de 44 px de alto en los enlaces de texto (D-23); con `inline-flex` el ancho sigue siendo el del texto.
const TEXT_LINK = "inline-flex min-h-11 items-center text-gray-400 hover:text-white";

// Textos en gray-400 sobre gray-900: contraste 6,8:1 (AA). Encabezados en `h2`: son las secciones de primer nivel
// del pie, que va después del contenido de la página.
export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white" role="contentinfo">
      <div className="container mx-auto px-4 py-12">
        <NoScriptNav linkClassName={TEXT_LINK} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:justify-items-start">
          <FooterSection title="Concesionario">
            <p className="text-gray-400 mb-1.5">
              Tu concesionario de confianza para vehículos nuevos y de segunda mano.
            </p>
            <SocialLinks />
          </FooterSection>
          <FooterSection title="Servicios">
            <ul className="-mt-2.5 flex flex-col">
              <FooterLink href="/gestion-de-venta" label="Tasación" />
              <FooterLink href="/contacto" label="Financiación" />
              <FooterLink href="/contacto" label="Garantía" />
            </ul>
          </FooterSection>
          <FooterSection title="Contacto">
            <address className="not-italic text-gray-400 flex flex-col">
              <p className="mb-2">{mainLocation.address}</p>
              <p>{mainLocation.addressLine2}</p>
              <p>
                <a href={mainPhoneHref} className={TEXT_LINK}>
                  {mainLocation.phone}
                </a>
              </p>
              <p>
                <a href="mailto:info@concesionario.com" className={TEXT_LINK}>
                  info@concesionario.com
                </a>
              </p>
            </address>
          </FooterSection>
        </div>
        <FooterBottom />
      </div>
    </footer>
  );
}

function FooterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {children}
    </div>
  );
}

function FooterLink({ href, label }: { href: Route; label: string }) {
  return (
    <li>
      <Link href={href} className={TEXT_LINK}>
        {label}
      </Link>
    </li>
  );
}

function SocialLinks() {
  return (
    // Iconos de 24 px en objetivos de 44 px; el margen negativo alinea el primer icono con el texto de encima.
    <div className="-ml-2.5 flex gap-1">
      <SocialButton href="#" icon={<FacebookIcon />} label="Facebook" />
      <SocialButton href="#" icon={<InstagramIcon />} label="Instagram" />
      <SocialButton href="#" icon={<TwitterIcon />} label="Twitter" />
    </div>
  );
}

function SocialButton({ href, icon, label }: { href: string; icon: JSX.Element; label: string }) {
  return (
    <a
      href={href}
      className="inline-flex size-11 items-center justify-center rounded-md text-gray-400 hover:text-white"
      aria-label={label}
    >
      {icon}
    </a>
  );
}

// El año del copyright es igual para todos: se cachea para que el pie siga en el shell estático.
async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

async function FooterBottom() {
  const year = await getCurrentYear();
  return (
    <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
      <p>© {year} Concesionario Lebauto. Todos los derechos reservados.</p>
    </div>
  );
}
