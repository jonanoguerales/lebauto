import "@/styles/global.css";
import type { Metadata, Viewport } from "next";
import { DEFAULT_SOCIAL_IMAGE } from "@/core/seo/metadata";
import { getSiteUrl, SITE_NAME } from "@/core/seo/site";
import { inter } from "@/utils/fonts";
import { ViewTransition } from "react";

// Valores por defecto: cada página pública define los suyos con `buildPageMetadata` (AC-37), y la canónica solo va allí
// para que no la hereden las páginas que no deben indexarse.
export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: `${SITE_NAME} | Concesionario de coches de segunda mano`, template: `%s | ${SITE_NAME}` },
  description: "Compra y vende coches nuevos y usados en Lebauto, tu concesionario de confianza.",
  openGraph: { type: "website", siteName: SITE_NAME, locale: "es_ES", images: [DEFAULT_SOCIAL_IMAGE] },
  icons: {
    icon: "/logo.webp",
  },
};

// Sin maximum-scale ni user-scalable: el zoom del navegador tiene que funcionar (D-23).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // `data-scroll-behavior`: Next desactiva el scroll suave de global.css al cambiar de página (no en las anclas).
    <html lang="es" data-scroll-behavior="smooth">
      <body
        className={`${inter.className} antialiased flex flex-col min-h-screen overflow-x-hidden bg-background text-foreground`}
      >
        {/* Cada layout de grupo (site, dashboard, auth) pone el único `<main>` de la página. */}
        {/* Sin Toaster global: solo lo montan las páginas que muestran avisos (contacto, venta, catálogo y
            dashboard), para no cargar sonner en el resto (T-20a). */}
        <ViewTransition>{children}</ViewTransition>
      </body>
    </html>
  );
}
