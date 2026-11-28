// Opciones fijas del filtro «Motor» y cómo se rotulan. Sacadas de MotorFilter en T-07b sin cambiarlas.

export interface PowerOption {
  cv: number;
  kw: number;
  last?: boolean;
}

export interface DisplacementOption {
  cc: number;
  last?: boolean;
}

export const transmissions = ["Manual", "Automático", "CVT", "DSG / Doble embrague"];
export const fuels = [
  "Diésel",
  "Gasolina",
  "Eléctrico",
  "Híbrido",
  "Híbrido enchufable",
  "Gas licuado (GLP)",
  "Gas natural (GNC)",
  "Otros",
];
export const envTags = [
  {
    value: "CERO",
    label: "Etiqueta CERO",
    icon: "/distintivos/CERO.svg",
  },
  {
    value: "ECO",
    label: "Etiqueta ECO",
    icon: "/distintivos/ECO.svg",
  },
  {
    value: "C",
    label: "Etiqueta C",
    icon: "/distintivos/C.svg",
  },
  {
    value: "B",
    label: "Etiqueta B",
    icon: "/distintivos/B.svg",
  },
];

export const drivetrains = ["4x4", "Delantera", "Trasera"];

export const powerOptions: PowerOption[] = [
  { cv: 50, kw: 37 },
  { cv: 60, kw: 44 },
  { cv: 70, kw: 51 },
  { cv: 80, kw: 59 },
  { cv: 90, kw: 66 },
  { cv: 100, kw: 74 },
  { cv: 110, kw: 81 },
  { cv: 120, kw: 88 },
  { cv: 130, kw: 96 },
  { cv: 140, kw: 104 },
  { cv: 150, kw: 112 },
  { cv: 160, kw: 120 },
  { cv: 170, kw: 128 },
  { cv: 180, kw: 136 },
  { cv: 190, kw: 144 },
  { cv: 200, kw: 152 },
  { cv: 250, kw: 192 },
  { cv: 300, kw: 232 },
  { cv: 350, kw: 272 },
  { cv: 400, kw: 312 },
  { cv: 500, kw: 392, last: true },
];
export const displacementOptions: DisplacementOption[] = [
  { cc: 1000 },
  { cc: 1200 },
  { cc: 1400 },
  { cc: 1600 },
  { cc: 1800 },
  { cc: 1900 },
  { cc: 2000 },
  { cc: 2200 },
  { cc: 2400 },
  { cc: 2600 },
  { cc: 3000 },
  { cc: 3500 },
  { cc: 4000 },
  { cc: 4500 },
  { cc: 5000 },
  { cc: 5500 },
  { cc: 6000 },
  { cc: 6500 },
  { cc: 7000, last: true },
];

const formatCC = (cc: number) => cc.toLocaleString("es");

export function formatPowerOption(opt: PowerOption) {
  return opt.last ? `${opt.cv} cv (${opt.kw} kW) o más` : `${opt.cv} cv (${opt.kw} kW)`;
}

export function formatDisplacementOption(opt: DisplacementOption) {
  return opt.last ? `${formatCC(opt.cc)} cc o más` : `${formatCC(opt.cc)} cc`;
}
