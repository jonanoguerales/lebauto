"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkPendingHint } from "@/common/components/LinkPendingHint";
import { isActivePath, type NavItem } from "./nav-items";

const BASE = "relative inline-flex min-h-11 min-w-11 items-center justify-center py-2 hover:opacity-70";
const UNDERLINE =
  "border-b-2 border-transparent data-active:border-primary data-active:font-semibold group-data-transparent/nav:data-active:border-white";

// Enlace del navbar de escritorio. Es isla para leer la ruta actual (subrayado del enlace activo) y para el
// indicador de navegación en curso, una barra fina sobre el borde inferior del enlace pulsado.
// El color del subrayado depende del navbar transparente de la portada (`data-transparent` en el <nav>).
export function NavbarLink({ item, underline }: { item: NavItem; underline: boolean }) {
  const pathname = usePathname();
  const active = isActivePath(pathname, item.href, item.match);

  return (
    <Link
      href={item.href}
      aria-current={pathname === item.href ? "page" : undefined}
      data-active={active || undefined}
      className={underline ? `${BASE} ${UNDERLINE}` : BASE}
    >
      {item.title}
      <LinkPendingHint className="inset-x-0 -bottom-0.5 h-0.5" />
    </Link>
  );
}
