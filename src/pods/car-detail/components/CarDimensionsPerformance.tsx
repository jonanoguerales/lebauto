import type { ReactNode } from "react";
import { Droplets, Fuel, Maximize, Sigma, Timer, TrendingUp, Weight } from "lucide-react";
import { cn } from "@/common/helpers/cn";
import { getCarSpecs, type CarSpec } from "../car-detail.specs";
import type { CarDetail } from "../car-detail.vm";
import { CarDimensionFigures } from "./CarDimensionFigures";

// Medidas, prestaciones y consumo de la ficha (AC-9): solo lo que hay en la base de datos. Lo que falta no deja hueco: se
// reparten el sitio los demás, y una mitad sin datos (o el bloque entero) no se muestra.
export default function CarDimensionsPerformance({ car }: { car: CarDetail }) {
  const specs = getCarSpecs(car);
  const cycle = car.consumptionCycle && `Ciclo ${car.consumptionCycle}`;

  const hasFigures = Boolean(specs.length || specs.width || specs.height);
  const capacities = withValue([
    { label: "Peso", spec: specs.weight, icon: <Weight size={20} className="text-slate-500" /> },
    { label: "Maletero", spec: specs.trunk, icon: <Maximize size={20} className="text-slate-500" /> },
    { label: "Depósito", spec: specs.fuelTank, icon: <Fuel size={20} className="text-slate-500" /> },
  ]);
  const metrics = withValue([
    { label: "Velocidad Máxima", spec: specs.topSpeed, icon: <TrendingUp className="w-5 h-5 text-sky-600" /> },
    { label: "0-100 km/h", spec: specs.acceleration, icon: <Timer className="w-5 h-5 text-sky-600" /> },
    { label: "Consumo Mixto", note: cycle, spec: specs.consumption, icon: <Droplets className="w-5 h-5 text-sky-600" /> },
    { label: "Emisiones CO₂", note: cycle, spec: specs.co2, icon: <Sigma className="w-5 h-5 text-sky-600" /> },
  ]);
  const hasDimensions = hasFigures || capacities.length > 0;

  if (!hasDimensions && metrics.length === 0) return null;

  return (
    <div className="py-8 bg-slate-50 rounded-xl my-8 shadow-lg border border-slate-200">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8 text-slate-800">
          Descubre tu próximo vehículo
        </h2>

        <div className="grid md:grid-cols-2 gap-y-16 gap-x-6 lg:gap-x-10 items-start">
          {hasDimensions && (
            <SpecColumn title="Dimensiones">
              {hasFigures && <CarDimensionFigures lengthMm={car.lengthMm} widthMm={car.widthMm} heightMm={car.heightMm} />}
              {capacities.length > 0 && (
                <dl
                  className={cn(
                    "flex gap-4 w-full max-w-xs sm:max-w-sm md:max-w-md mx-auto",
                    hasFigures && "pt-6 border-t border-slate-300/70 mt-4",
                  )}
                >
                  {capacities.map((item) => (
                    <Capacity key={item.label} {...item} />
                  ))}
                </dl>
              )}
            </SpecColumn>
          )}

          {metrics.length > 0 && (
            <SpecColumn title="Prestaciones y Consumo">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-6 w-full max-w-xs sm:max-w-sm mx-auto">
                {metrics.map((item) => (
                  <PerformanceMetric key={item.label} {...item} />
                ))}
              </dl>
            </SpecColumn>
          )}
        </div>
      </div>
    </div>
  );
}

interface SpecItem {
  label: string;
  /** Segunda línea de la etiqueta: el ciclo de homologación. */
  note?: string;
  spec: CarSpec;
  icon: ReactNode;
}

function withValue(items: (Omit<SpecItem, "spec"> & { spec?: CarSpec })[]): SpecItem[] {
  return items.filter((item): item is SpecItem => item.spec !== undefined);
}

function SpecColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center md:only:col-span-2">
      <div className="relative w-full text-center mb-10">
        <hr className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-slate-300/80" />
        <h3 className="relative inline-block text-sm font-semibold uppercase tracking-wider text-muted-foreground bg-slate-50 px-4">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

// En las dos listas la etiqueta (<dt>) va antes que el valor en el HTML y debajo en pantalla (flex-col-reverse).
function Capacity({ icon, label, spec }: SpecItem) {
  return (
    <div className="flex-1 flex flex-col-reverse justify-end items-center text-center">
      <dt className="text-xs text-muted-foreground uppercase tracking-wide mt-0.5">{label}</dt>
      <dd className="font-semibold text-sm sm:text-base text-slate-700 leading-tight sm:leading-6">
        <span className="flex justify-center mb-1.5">{icon}</span>
        {spec.value} {spec.unit}
      </dd>
    </div>
  );
}

function PerformanceMetric({ icon, label, note, spec }: SpecItem) {
  return (
    <div className="flex flex-col-reverse justify-end items-center text-center last:odd:col-span-2">
      <dt className="text-sm font-semibold text-slate-600 uppercase tracking-wider mt-1">
        {label}
        {note && <span className="block text-xs font-medium normal-case tracking-normal"> {note}</span>}
      </dt>
      <dd className="relative w-24 h-24 sm:w-28 sm:h-28 mb-2 group">
        <div className="absolute inset-0 border-2 border-sky-500 rounded-full flex items-center justify-center transition-all duration-300 group-hover:border-sky-600 motion-safe:group-hover:scale-105">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-sky-600 group-hover:text-sky-700 transition-colors">
              {spec.value}
            </div>{" "}
            <div className="text-xs sm:text-sm text-muted-foreground -mt-1">{spec.unit}</div>
          </div>
        </div>
        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-slate-50 p-1 rounded-full shadow-xs border border-slate-200">
          {icon}
        </div>
      </dd>
    </div>
  );
}
