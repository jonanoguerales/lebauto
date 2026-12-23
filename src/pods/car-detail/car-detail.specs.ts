import { getConsumptionUnit } from "@/common/helpers/consumption-unit";
import type { CarDetail, ConsumptionCycle } from "./car-detail.vm";

// Datos técnicos de la ficha en formato español (AC-9, T-22g3). «Dimensiones y prestaciones» y «Detalles técnicos» salen
// de aquí, así que no pueden dar cifras distintas. Un dato ausente queda `undefined`: no se estima ni se rellena.

export interface CarSpec {
  value: string;
  unit: string;
}

type TechnicalData = Pick<
  CarDetail,
  | "fuel" | "lengthMm" | "widthMm" | "heightMm" | "weightKg" | "trunkLiters" | "fuelTankLiters" | "topSpeedKmh"
  | "acceleration0To100" | "consumptionCombined" | "co2GKm"
>;

const formatNumber = (value: number, minimumFractionDigits = 0) =>
  new Intl.NumberFormat("es-ES", { minimumFractionDigits }).format(value);

function toSpec(value: number | undefined, unit: string, minimumFractionDigits?: number): CarSpec | undefined {
  return value === undefined ? undefined : { value: formatNumber(value, minimumFractionDigits), unit };
}

export function getCarSpecs(car: TechnicalData) {
  return {
    length: toSpec(car.lengthMm, "mm"),
    width: toSpec(car.widthMm, "mm"),
    height: toSpec(car.heightMm, "mm"),
    weight: toSpec(car.weightKg, "kg"),
    trunk: toSpec(car.trunkLiters, "l"),
    fuelTank: toSpec(car.fuelTankLiters, "l"),
    topSpeed: toSpec(car.topSpeedKmh, "km/h"),
    acceleration: toSpec(car.acceleration0To100, "s", 1),
    consumption: toSpec(car.consumptionCombined, getConsumptionUnit(car.fuel), 1),
    co2: toSpec(car.co2GKm, "g/km"),
  };
}

/** Medida de las siluetas, en metros: 4694 → «4,69 m». */
export function formatMetres(millimetres: number): string {
  const metres = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${metres.format(millimetres / 1000)} m`;
}

/** «Consumo combinado (WLTP)»; sin ciclo conocido, solo la etiqueta. */
export function withCycle(label: string, cycle?: ConsumptionCycle): string {
  return cycle ? `${label} (${cycle})` : label;
}

export interface TechnicalGroup {
  title: string;
  rows: { label: string; value: string }[];
}

/** Grupos de «Detalles técnicos» con sus filas con dato; los que no tienen ninguna no salen (puede quedar vacío). */
export function getTechnicalGroups(car: CarDetail): TechnicalGroup[] {
  const specs = getCarSpecs(car);
  const toText = (spec?: CarSpec) => spec && `${spec.value} ${spec.unit}`;
  const toGroup = (title: string, rows: [label: string, value: string | undefined][]): TechnicalGroup => ({
    title,
    rows: rows.flatMap(([label, value]) => (value ? [{ label, value }] : [])),
  });

  return [
    toGroup("Motor", [
      ["Combustible", car.fuel],
      ["Potencia", car.power ? `${car.power} CV` : undefined],
      ["Transmisión", car.transmission],
      [withCycle("Consumo combinado", car.consumptionCycle), toText(specs.consumption)],
      [withCycle("Emisiones CO₂", car.consumptionCycle), toText(specs.co2)],
    ]),
    toGroup("Dimensiones", [
      ["Longitud", toText(specs.length)],
      ["Anchura", toText(specs.width)],
      ["Altura", toText(specs.height)],
      ["Maletero", toText(specs.trunk)],
      ["Peso", toText(specs.weight)],
    ]),
  ].filter((group) => group.rows.length > 0);
}
