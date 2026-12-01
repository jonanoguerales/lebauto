import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/common/components/ui/button";
import type { HomeSubsidy } from "../home.vm";

// Clases completas por tono para que Tailwind las detecte.
const TONE_CLASSES: Record<HomeSubsidy["tone"], { card: string; icon: string }> = {
  blue: { card: "bg-blue-50 text-blue-700", icon: "text-blue-600" },
  green: { card: "bg-green-50 text-green-700", icon: "text-green-600" },
  purple: { card: "bg-purple-50 text-purple-700", icon: "text-purple-600" },
};

export function SubsidiesSection({ subsidies }: { subsidies: HomeSubsidy[] }) {
  return (
    <section className="py-20" aria-labelledby="subsidies-title">
      <div className="container mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 id="subsidies-title" className="text-3xl font-bold mb-4">
            Ayudas y subvenciones
          </h2>
          <p className="text-lg text-muted-foreground">
            Te ayudamos a aprovechar las ayudas disponibles para la compra de tu vehículo eléctrico. Los importes y
            requisitos cambian con la normativa: consúltanos el detalle de tu caso.
          </p>
        </div>

        <ul className="grid md:grid-cols-3 gap-8 mb-12">
          {subsidies.map((subsidy) => {
            const tone = TONE_CLASSES[subsidy.tone];
            return (
              <li key={subsidy.title}>
                <article className={`h-full p-8 rounded-lg border ${tone.card}`}>
                  <div className="size-12 p-3 rounded-full flex items-center justify-center mb-6 bg-white">
                    <subsidy.icon aria-hidden="true" className={`size-6 ${tone.icon}`} />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{subsidy.title}</h3>
                  <p>{subsidy.description}</p>
                </article>
              </li>
            );
          })}
        </ul>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 max-w-3xl mx-auto">
          <h3 className="text-2xl font-semibold mb-4 text-center">¿Necesitas ayuda con la tramitación?</h3>
          <p className="text-muted-foreground mb-6 text-center">
            Nuestro equipo de expertos te guiará en todo el proceso de solicitud de ayudas y subvenciones, asegurándonos
            de que obtengas el máximo beneficio posible.
          </p>
          <div className="flex justify-center">
            <Button className="group h-11" asChild>
              <Link href="/contacto">
                Más información sobre ayudas
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 motion-safe:transition-transform group-hover:translate-x-1"
                />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
