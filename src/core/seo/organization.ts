import { absoluteUrl, SITE_NAME } from "./site";

/**
 * Lebauto como nodo de JSON-LD (AC-37). La portada lo completa como `AutoDealer` con sus sedes; las demás páginas lo
 * citan como vendedor o proveedor, y el `@id` común indica que es el mismo negocio.
 */
export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
  };
}
