import { Mail, Phone } from "lucide-react";
import { Button } from "@/common/components/ui/button";

interface Props {
  phoneHref: string;
  emailHref: string;
}

export function ContactHero({ phoneHref, emailHref }: Props) {
  return (
    <section className="bg-gray-900 text-primary-foreground py-16 mt-[50px] md:mt-20">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-4">Contacto</h1>
        <p className="text-xl text-center mb-8 max-w-2xl mx-auto">
          Estamos aquí para ayudarte. Ponte en contacto con nosotros para
          cualquier consulta o visita nuestro concesionario.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button
            variant="outline"
            size="lg"
            className="bg-transparent border-white hover:bg-white hover:text-primary"
            asChild
          >
            <a href={phoneHref}>
              <Phone className="mr-2 h-4 w-4" /> Llamar ahora
            </a>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a href={emailHref}>
              <Mail className="mr-2 h-4 w-4" /> Enviar email
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
