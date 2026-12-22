import { buildCatalogHref, parseCatalogUrl } from "./car-catalog.url";

// Recargas del listado que no pasan por la transición de los filtros: los `<Link>` de servidor de dentro del listado
// (paginación, «Ir a la primera página», «Limpiar filtros»). Navegan con el router de Next y aquí solo se reconoce
// el clic para mostrar el mismo skeleton mientras llega la otra página.

/** URL canónica del catálogo (ruta y parámetros en el orden de `buildCatalogHref`), para comparar dos búsquedas. */
export function canonicalCatalogSearch(params: Pick<URLSearchParams, "get">): string {
  const { filters, sort, page } = parseCatalogUrl(params);
  return buildCatalogHref(filters, sort, page);
}

/** Lo que importa del clic: botón, teclas modificadoras y si alguien ya lo canceló. */
export interface LinkClick {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}

/** El enlace pulsado: `href` absoluto (`HTMLAnchorElement.href`), `target` y si lleva `download`. */
export interface ClickedLink {
  href: string;
  target: string;
  download: boolean;
}

/**
 * URL canónica de destino si el clic es una navegación de cliente a otra búsqueda del catálogo (la misma ruta), igual
 * que la haría `<Link>`; `null` si el navegador lo gestiona por su cuenta (botón central, Ctrl/⌘/Mayús/Alt, otra
 * pestaña, descarga), si va a otra ruta (la ficha de un coche) o si es la búsqueda que ya se ve.
 */
export function catalogLinkTarget(click: LinkClick, link: ClickedLink, currentHref: string): string | null {
  if (click.defaultPrevented || click.button !== 0) return null;
  if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null;
  if ((link.target && link.target !== "_self") || link.download) return null;

  const current = new URL(currentHref);
  const next = new URL(link.href, current);
  if (next.origin !== current.origin || next.pathname !== current.pathname) return null;

  const target = canonicalCatalogSearch(next.searchParams);
  return target === canonicalCatalogSearch(current.searchParams) ? null : target;
}
