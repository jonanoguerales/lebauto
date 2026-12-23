import { Button } from "@/common/components/ui/button";
import { mainPhoneHref } from "@/core/business/locations";

export function SellCarFinalCta() {
  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="container mx-auto text-center relative z-10">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">¿Listo para vender tu coche?</h2>
          <p className="text-xl mb-8">
            Obtén una valoración gratuita sin compromiso y vende tu coche al mejor precio posible.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold text-base" asChild>
              <a href="#formulario">Solicitar valoración</a>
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

      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-grid-white/[0.05] bg-size-[20px_20px]"></div>
    </section>
  );
}
