import type { Route } from "next";

/** `exact`: solo la propia ruta. `prefix`: la ruta y sus subrutas (p. ej. las fichas del catálogo). */
export type NavMatch = "exact" | "prefix";

export interface NavItem {
  title: string;
  href: Route;
  match: NavMatch;
}

// Enlaces del navbar de escritorio y del menú móvil (mismo orden y rutas en los dos).
export const NAV_ITEMS: readonly NavItem[] = [
  { title: "Inicio", href: "/", match: "exact" },
  { title: "Coches de ocasión", href: "/coches-segunda-mano", match: "prefix" },
  { title: "Cargadores", href: "/cargadores", match: "prefix" },
  { title: "Gestión de venta", href: "/gestion-de-venta", match: "exact" },
  { title: "Renting", href: "/renting", match: "exact" },
  { title: "Contacto", href: "/contacto", match: "exact" },
];

/** Indica si el enlace `href` corresponde a la página actual. */
export function isActivePath(pathname: string, href: string, match: NavMatch): boolean {
  if (pathname === href) return true;
  if (match === "exact" || href === "/") return false;
  return pathname.startsWith(`${href}/`);
}
