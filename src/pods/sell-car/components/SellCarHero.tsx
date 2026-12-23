import { Button } from "@/common/components/ui/button";
import { mainPhoneHref } from "@/core/business/locations";

export function SellCarHero() {
  return (
    <section className="relative mt-[50px] md:mt-20 py-24 bg-linear-to-br from-primary via-primary/90 to-primary/70 text-white overflow-hidden">
      <div className="absolute inset-0 bg-grid-white/[0.05] bg-size-[20px_20px]"></div>
      <div className="container mx-auto relative z-10">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight md:leading-none">
            Vende tu coche <span className="text-yellow-300">sin complicaciones</span>
          </h1>
          <p className="text-xl mb-8 text-white/90">
            Gestionamos todo el proceso de venta de tu vehículo para que tú solo tengas que preocuparte de recibir el
            dinero.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold text-base" asChild>
              <a href="#formulario">Solicitar valoración gratuita</a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-white text-primary hover:bg-white/90 font-semibold text-base"
              asChild
            >
              <a href={mainPhoneHref}>Llamar ahora</a>
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-yellow-300/20 rounded-full blur-3xl"></div>
      <div className="absolute top-12 -right-12 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>
    </section>
  );
}
