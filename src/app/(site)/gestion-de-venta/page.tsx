import { buildPageMetadata } from "@/core/seo/metadata"
import { SellCar } from "@/pods/sell-car"

export const metadata = buildPageMetadata({
  title: "Vender mi coche | Tasación gratuita",
  description:
    "Vende tu coche de forma rápida, segura y al mejor precio. Tasación gratuita sin compromiso. Gestionamos todo el proceso por ti, pago inmediato y seguro.",
  path: "/gestion-de-venta",
})

export default function SellCarPage() {
  return <SellCar />
}
