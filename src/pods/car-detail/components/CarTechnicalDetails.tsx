import { getTechnicalGroups } from "../car-detail.specs";
import type { CarDetail } from "../car-detail.vm";
import { InfoItem } from "./InfoItem";

interface CarTechnicalDetailsProps {
  car: CarDetail;
  /** Nivel de los títulos de grupo: `h3` cuando el bloque ya lleva su propio `h2`. */
  headingLevel?: "h2" | "h3";
}

// «Detalles técnicos» de la ficha (AC-9): solo las filas con dato; un grupo sin ninguna no se muestra.
export default function CarTechnicalDetails({ car, headingLevel: Heading = "h2" }: CarTechnicalDetailsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {getTechnicalGroups(car).map(({ title, rows }) => (
        <div key={title}>
          <Heading className="font-semibold mb-2">{title}</Heading>
          <ul className="space-y-1 text-sm">
            {rows.map(({ label, value }) => (
              <li key={label}>
                <InfoItem label={label} value={value} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
