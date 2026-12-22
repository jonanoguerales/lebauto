"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActivePath, type NavItem } from "./nav-items";

// Enlace del navbar de escritorio. Es isla solo para leer la ruta actual (subrayado del enlace activo).
// El color del subrayado depende del navbar transparente de la portada (`data-transparent` en el <nav>).
export function NavbarLink({ item, underline }: { item: NavItem; underline: boolean }) {
  const pathname = usePathname();
  const active = isActivePath(pathname, item.href, item.match);

  return (
    <Link
      href={item.href}
      aria-current={pathname === item.href ? "page" : undefined}
      data-active={active || undefined}
      className={
        underline
          ? "inline-flex min-h-11 items-center border-b-2 border-transparent py-2 hover:opacity-70 data-active:border-primary data-active:font-semibold group-data-transparent/nav:data-active:border-white"
          : "inline-flex min-h-11 items-center py-2 hover:opacity-70"
      }
    >
      {item.title}
    </Link>
  );
}
