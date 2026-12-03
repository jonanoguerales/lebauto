import { Fragment } from "react";
import type { ContactDetail } from "../contact.vm";
import { ContactMap } from "./ContactMap";

interface Props {
  details: ContactDetail[];
  mapSrc: string;
}

export function ContactVisit({ details, mapSrc }: Props) {
  return (
    <section className="py-16">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col">
            <h2 className="text-3xl font-bold mb-6">Ven a conocernos</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Visita nuestro concesionario y descubre nuestra amplia selección
              de vehículos. Nuestro equipo estará encantado de atenderte y
              ayudarte a encontrar el coche perfecto para ti.
            </p>

            <div className="space-y-6">
              {details.map(({ icon: Icon, title, lines, href }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-lg">{title}</h3>
                    <p className="text-muted-foreground">
                      {href ? (
                        <a href={href} className="hover:text-primary">
                          {lines.join(" ")}
                        </a>
                      ) : (
                        lines.map((line, index) => (
                          <Fragment key={line}>
                            {index > 0 && <br />}
                            {line}
                          </Fragment>
                        ))
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl overflow-hidden shadow-lg border">
            <ContactMap src={mapSrc} />
          </div>
        </div>
      </div>
    </section>
  );
}
