import { CheckCircle, Star } from "lucide-react";
import SellCarForm from "./SellCarForm";

// Sección del formulario (ancla `#formulario` de los botones del hero y de la llamada final).
export function ValuationRequest() {
  return (
    <section id="formulario" className="py-20 bg-white">
      <div className="container mx-auto">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="bg-primary/5 p-6 rounded-xl border border-primary/10 mb-8">
                <h2 id="valuation-title" className="text-3xl font-bold mb-6">Solicita una valoración gratuita</h2>
                <p className="text-lg text-gray-700 mb-4">
                  Rellena el formulario y nos pondremos en contacto contigo para valorar tu vehículo sin ningún
                  compromiso.
                </p>
                <div className="flex items-center gap-2 text-primary">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <span className="font-medium">Sin compromiso</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  Lo que dicen nuestros clientes
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <p className="italic mb-2">
                    &quot;Proceso rápido y sin complicaciones. Vendí mi coche en menos de una semana y al mejor precio.&quot;
                  </p>
                  <p className="font-medium">Carlos Martínez</p>
                  <p className="text-sm text-gray-600">Vendió un Audi A4 2018</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-1">
              <SellCarForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
