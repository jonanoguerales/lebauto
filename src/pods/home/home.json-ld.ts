import type { BusinessLocation } from "@/core/business/locations";
import { organizationJsonLd } from "@/core/seo/organization";
import { absoluteUrl, SITE_NAME } from "@/core/seo/site";

/** Datos estructurados del concesionario (AC-37): las sedes y teléfonos que enseña la portada, sin nada más. */
export function buildHomeJsonLd(locations: BusinessLocation[]) {
  const department = locations.map(({ city, phone, address, addressLine2 }) => ({
    "@type": "AutoDealer",
    name: `${SITE_NAME} ${city}`,
    telephone: phone,
    // La segunda línea es el municipio (Torrejón de Ardoz en la sede de Madrid).
    address: { "@type": "PostalAddress", streetAddress: address, addressLocality: addressLine2, addressCountry: "ES" },
  }));

  return {
    ...organizationJsonLd(),
    "@type": "AutoDealer",
    description: "Concesionario de coches eléctricos, de segunda mano, ocasión y km 0.",
    logo: absoluteUrl("/logo.webp"),
    // La web no señala una sede central: las direcciones del negocio son las de todas sus sedes.
    address: department.map(({ address }) => address),
    department,
  };
}
