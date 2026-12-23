import { getCarSpecs, withCycle, type CarSpec } from "../car-detail.specs";
import type { CarDetail } from "../car-detail.vm";
import { InfoItem } from "./InfoItem";

const toText = (spec?: CarSpec) => spec && `${spec.value} ${spec.unit}`;

// Pestaña «Detalles técnicos» de la ficha (AC-9): solo las filas con dato; un grupo sin ninguna no se muestra.
export default function CarTechnicalDetails({ car }: { car: CarDetail }) {
  const specs = getCarSpecs(car);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SpecGroup
        title="Motor"
        rows={[
          ["Combustible", car.fuel],
          ["Potencia", car.power && `${car.power} CV`],
          ["Transmisión", car.transmission],
          [withCycle("Consumo combinado", car.consumptionCycle), toText(specs.consumption)],
          [withCycle("Emisiones CO₂", car.consumptionCycle), toText(specs.co2)],
        ]}
      />
      <SpecGroup
        title="Dimensiones"
        rows={[
          ["Longitud", toText(specs.length)],
          ["Anchura", toText(specs.width)],
          ["Altura", toText(specs.height)],
          ["Maletero", toText(specs.trunk)],
          ["Peso", toText(specs.weight)],
        ]}
      />
    </div>
  );
}

function SpecGroup({ title, rows }: { title: string; rows: [label: string, value: string | 0 | undefined][] }) {
  const known = rows.filter(([, value]) => value);
  if (known.length === 0) return null;

  return (
    <div>
      <h2 className="font-semibold mb-2">{title}</h2>
      <ul className="space-y-1 text-sm">
        {known.map(([label, value]) => (
          <li key={label}>
            <InfoItem label={label} value={value} />
          </li>
        ))}
      </ul>
    </div>
  );
}
