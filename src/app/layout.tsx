import "@/styles/global.css";
import type { Metadata, Viewport } from "next";
import { inter } from "@/utils/fonts";
import { ViewTransition } from "react";

export const metadata: Metadata = {
  metadataBase: new URL("https://lebauto.vercel.app"),
  title: "Lebauto | Concesionario de coches de segunda mano",
  description:
    "Compra y vende coches nuevos y usados en Lebauto, tu concesionario de confianza.",
  keywords: [
    "coches nuevos",
    "coches usados",
    "concesionario online",
    "segunda mano",
    "vehículos ocasión",
    "km0",
  ],
  openGraph: {
    title: "Lebauto | Concesionario de coches de segunda mano",
    description:
      "Explora una amplia gama de coches nuevos, de segunda mano en Lebauto, km0.",
    images: "/imgHome.png",
  },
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
