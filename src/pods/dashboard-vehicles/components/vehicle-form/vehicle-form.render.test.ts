import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { Form } from "@/common/components/ui/form";
import { getVehicleFormDefaults, hasElectricFields } from "../../dashboard-vehicles.form";
import type { VehicleFormInput, VehicleFormValues } from "../../dashboard-vehicles.schema";
import type { Car } from "../../dashboard-vehicles.vm";
import { BasicSection } from "./BasicSection";
import { DescriptionSection } from "./DescriptionSection";
import { DetailsSection } from "./DetailsSection";
import { ElectricSection } from "./ElectricSection";
import { PricingSection } from "./PricingSection";
import { SpecsSection } from "./SpecsSection";
import { TechnicalSection } from "./TechnicalSection";

// T-12e · AC-24 (specs/001-lebauto.md): el formulario de vehículos partido en secciones pinta los mismos
// campos, en el mismo orden y con los mismos valores iniciales. Se renderiza en el servidor (sin jsdom) con
// el mismo `useForm` que el diálogo y sin las pestañas, porque Radix no pinta su contenido fuera del navegador.
function renderForm(vehicle: Car | null) {
  function Harness() {
    const form = useForm<VehicleFormInput, unknown, VehicleFormValues>({
      defaultValues: getVehicleFormDefaults(vehicle),
    });
    const { control } = form;
    const sections = createElement(
      Fragment,
      null,
      createElement(BasicSection, { control }),
      createElement(DetailsSection, { control }),
      createElement(TechnicalSection, { control }),
      hasElectricFields(form.watch("fuel")) && createElement(ElectricSection, { control }),
      createElement(SpecsSection, { control }),
      createElement(PricingSection, { control }),
      createElement(DescriptionSection, { control }),
    );
    const VehicleForm = Form<VehicleFormInput, unknown, VehicleFormValues>;
    // `FormProvider` declara `children` como prop obligatoria; sin JSX (los tests son `.ts`) va en las props.
    // eslint-disable-next-line react/no-children-prop
    return createElement(VehicleForm, { ...form, children: createElement("form", null, sections) });
  }
  return renderToStaticMarkup(createElement(Harness));
}

const ELECTRIC_LABELS = [
  "Autonomía eléctrica (km)",
  "Capacidad de batería (kWh)",
  "Tiempo de carga (horas)",
  "Tipo de conector",
  "Carga rápida",
];

const LABELS_IN_ORDER = [
  "Marca", "Modelo", "Variante", "Estado", "Año", "Kilometraje",
  "Color", "Puertas", "Plazas", "Ubicación", "Tipo de carrocería", "Etiqueta medioambiental",
  "Combustible", "Transmisión", "Tracción", "Potencia (CV)", "Cilindrada (cc)",
  ...ELECTRIC_LABELS,
  "Longitud (mm)", "Anchura sin retrovisores (mm)", "Altura (mm)", "Peso en orden de marcha, con conductor (kg)",
  "Maletero (l)", "Velocidad máxima (km/h)", "De 0 a 100 km/h (s)", "Consumo combinado (kWh/100 km)",
  "Emisiones de CO₂ (g/km)", "Ciclo de homologación",
  "Precio (€)", "Precio financiado (€)", "Cuota mensual", "IVA deducible",
  "Descripción",
];

const car: Car = {
  id: "v1",
  brand: "Tesla",
  model: "Model 3",
  variant: "Long Range",
  condition: "Seminuevo",
  price: 39900,
  location: "Madrid",
  year: 2022,
  mileage: 15000,
  bodyType: "Berlina",
  fuel: "Eléctrico",
  transmission: "Automático",
  environmentalTag: "CERO",
  color: "Blanco",
  doors: 4,
  seats: 5,
  electricRange: 612,
  images: [],
  monthlyPrice: 455,
  lengthMm: 4694,
  acceleration0To100: 4.4,
  co2GKm: 0,
  consumptionCycle: "WLTP",
  description: "Impecable",
};

describe("formulario de vehículos por secciones (T-12e AC-24)", () => {
  it("pinta todas las etiquetas en el orden del formulario original", () => {
    const html = renderForm(car);
    const positions = LABELS_IN_ORDER.map((label) => html.indexOf(`>${label}<`));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it("en un alta no pinta los campos eléctricos, que dependen del combustible", () => {
    const html = renderForm(null);
    expect(html).toContain(">Cilindrada (cc)<");
    for (const label of ELECTRIC_LABELS) expect(html).not.toContain(`>${label}<`);
  });

  it("al editar, rellena los campos con los datos del coche", () => {
    const html = renderForm(car);
    for (const value of ["Tesla", "Model 3", "Long Range", "2022", "15000", "Madrid", "612", "39900", "4694", "4,4"]) {
      expect(html).toContain(`value="${value}"`);
    }
    expect(html).toContain(">Impecable</textarea>");
  });

  it("batería y tiempo de carga son campos de texto con teclado decimal (AC-24, T-22g5)", () => {
    const html = renderForm({ ...car, batteryCapacity: 75.5 });
    expect(html).toMatch(/<input[^>]*type="text"[^>]*inputMode="decimal"[^>]*name="battery_capacity"[^>]*value="75,5"/);
    expect(html).toMatch(/<input[^>]*type="text"[^>]*inputMode="decimal"[^>]*name="charging_time"/);
  });

  it("la unidad del consumo y el depósito dependen del combustible (AC-9, T-22g4)", () => {
    expect(renderForm(car)).not.toContain(">Depósito (l)<");
    const petrol = renderForm({ ...car, fuel: "Gasolina" });
    expect(petrol).toContain(">Depósito (l)<");
    expect(petrol).toContain(">Consumo combinado (l/100 km)<");
    expect(renderForm({ ...car, fuel: "Gas natural (GNC)" })).toContain(">Consumo combinado (kg/100 km)<");
  });

  it("el CO2 a 0 se ve, y el ciclo se puede dejar vacío (AC-9, T-22g4)", () => {
    const html = renderForm(car);
    expect(html).toMatch(/<input[^>]*name="co2_g_km"[^>]*value="0"/);
    expect(html).toContain('<option value="WLTP" selected="">WLTP</option>');
    expect(renderForm(null)).toContain('<option value="" selected="">Sin indicar</option>');
  });

  it("la cuota se muestra calculada en un <output>, con plazo y TAE, y no hay campo para escribirla (AC-9, T-22g4)", () => {
    const html = renderForm({ ...car, financePrice: 30900 });
    expect(html).toMatch(/<output[^>]*>393 €<\/output>/);
    expect(html).toContain("120 meses");
    expect(html).toContain("9,5\u00a0%");
    expect(html).not.toContain('name="monthly_price"');
    expect(html).not.toContain('value="455"');
    expect(renderForm(null)).toMatch(/<output[^>]*>--- €<\/output>/);
  });
});
