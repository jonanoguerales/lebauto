import { ContactForm } from "./ContactForm";

// Sección del formulario: el texto es estático y solo el formulario es isla de cliente.
export function ContactMessage() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Envíanos un mensaje</h2>
          <p className="text-lg text-muted-foreground">
            ¿Tienes alguna pregunta o necesitas más información? Completa el
            formulario y nos pondremos en contacto contigo lo antes posible.
          </p>
        </div>
        <div className="max-w-2xl mx-auto">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
