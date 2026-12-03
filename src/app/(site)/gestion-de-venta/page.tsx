import type { Metadata } from "next"
import { SellCar } from "@/pods/sell-car"

export const metadata: Metadata = {
  title: "Vender mi coche | Tasación gratuita | Concesionario",
  description:
    "Vende tu coche de forma rápida, segura y al mejor precio. Tasación gratuita sin compromiso. Gestionamos todo el proceso por ti, pago inmediato y seguro.",
  keywords: [
    "vender coche",
    "tasación coche",
    "valoración vehículo",
    "venta de coches",
    "compra de coches usados",
    "vender coche usado",
    "vender coche segunda mano",
    "mejor precio coche usado",
    "vender coche rápido",
    "compra venta automóviles",
  ],
  openGraph: {
    title: "Vende tu coche al mejor precio | Tasación gratuita sin compromiso",
    description:
      "Gestionamos todo el proceso de venta de tu vehículo. Valoración gratuita, pago inmediato y sin complicaciones.",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vende tu coche al mejor precio | Tasación gratuita",
    description:
      "Gestionamos todo el proceso de venta de tu vehículo. Valoración gratuita, pago inmediato y sin complicaciones.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/vender-mi-coche",
  },
}

export default function SellCarPage() {
  return <SellCar />
}
