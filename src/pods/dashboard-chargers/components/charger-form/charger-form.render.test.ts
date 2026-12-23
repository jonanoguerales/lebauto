import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { Form } from "@/common/components/ui/form";
import { getChargerFormDefaults } from "../../dashboard-chargers.form";
import type { ChargerFormInput, ChargerFormValues } from "../../dashboard-chargers.schema";
import type { Charger } from "../../dashboard-chargers.vm";
import { BasicSection } from "./BasicSection";
import { DescriptionSection } from "./DescriptionSection";
import { DetailsSection } from "./DetailsSection";
import { ImageSection } from "./ImageSection";
import { PricingSection } from "./PricingSection";

// T-12c · AC-25 (specs/001-lebauto.md): el formulario de cargadores partido en secciones pinta los mismos
// campos, en el mismo orden y con los mismos valores iniciales. Se renderiza en el servidor (sin jsdom) con
// el mismo `useForm` que el diálogo, porque el `Dialog` de Radix no pinta su contenido fuera del navegador.
function renderForm(charger: Charger | null) {
  function Harness() {
    const form = useForm<ChargerFormInput, unknown, ChargerFormValues>({
      defaultValues: getChargerFormDefaults(charger),
    });
    const { control } = form;
    const sections = createElement(
      Fragment,
      null,
      createElement(BasicSection, { control }),
      createElement(ImageSection, {
        control,
        currentImageUrlPreview: charger?.image_url,
        isProcessing: false,
        handleImageFileChange: () => {},
        handleRemoveImage: () => {},
      }),
      createElement(PricingSection, { control }),
      createElement(DescriptionSection, { control }),
      createElement(DetailsSection, { control }),
    );
    const ChargerForm = Form<ChargerFormInput, unknown, ChargerFormValues>;
    // `FormProvider` declara `children` como prop obligatoria, así que sin JSX (los tests son `.ts`) hay que
    // pasarlo en las props para que TypeScript lo acepte.
    // eslint-disable-next-line react/no-children-prop
    return createElement(ChargerForm, { ...form, children: createElement("form", null, sections) });
  }
  return renderToStaticMarkup(createElement(Harness));
}

const LABELS_IN_ORDER = [
  "Nombre del Cargador",
  "Marca (Opcional)",
  "Potencia (kW)",
  "Tipo de Conector",
  "Categoría",
  "Imagen Principal",
  "Precio (€)",
  "Coste Instalación (€) (Opcional)",
  "Características",
  "Descripción (Opcional)",
  "Detalles Adicionales (Opcional)",
  "Eficiencia (%)",
  "Dimensiones",
  "Peso (kg)",
  "Garantía (años)",
  "Notas de Compatibilidad",
];

describe("formulario de cargadores por secciones (T-12c AC-25)", () => {
  it("pinta todas las etiquetas en el orden del formulario original", () => {
    // El asterisco de los obligatorios (T-15b) va aparte, oculto al lector de pantalla.
    const html = renderForm(null).replaceAll(' <span aria-hidden="true">*</span>', "");
    const positions = LABELS_IN_ORDER.map((label) => html.indexOf(`>${label}<`));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  // T-15b · AC-25 y D-21: obligatorios marcados (`required` y asterisco) y el selector de imagen asociado a su
  // etiqueta y ayuda, con los tipos que admite el bucket.
  it("marca los obligatorios y asocia el selector de imagen (T-15b AC-25)", () => {
    const html = renderForm(null);
    for (const name of ["name", "power_kw", "price_eur"]) {
      expect(html).toMatch(new RegExp(`<input[^>]*name="${name}"[^>]*required|<input[^>]*required[^>]*name="${name}"`));
    }
    expect(html).toMatch(/<input[^>]*maxLength="120"[^>]*name="name"|<input[^>]*name="name"[^>]*maxLength="120"/);
    const file = html.match(/<input[^>]*type="file"[^>]*>/)?.[0] ?? "";
    expect(file).toContain('accept="image/jpeg,image/png,image/webp,image/avif"');
    const id = file.match(/id="([^"]+)"/)?.[1];
    expect(html).toContain(`for="${id}"`);
    expect(file).toMatch(/aria-describedby="[^"]*-form-item-description"/);
  });

  // T-22g5 · AC-25 y D-21.
  it("los decimales son campos de texto con teclado decimal y su `name`", () => {
    const html = renderForm(null);
    for (const name of ["power_kw", "price_eur", "installation_cost_eur", "efficiency", "weight_kg"]) {
      const input = html.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`))?.[0];
      expect(input).toContain('type="text"');
      expect(input).toContain('inputMode="decimal"');
    }
    expect(html).toMatch(/<input[^>]*name="power_kw"[^>]*value="7,4"/);
  });

  it("la etiqueta y la ayuda de «Características» apuntan a su campo", () => {
    const html = renderForm(null);
    const input = html.match(/<input[^>]*placeholder="Añade características[^>]*>/)?.[0] ?? "";
    const id = input.match(/ id="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(html).toMatch(new RegExp(`<label[^>]*for="${id}"[^>]*>Características<`));
    expect(input).toContain(`aria-describedby="${id}-description"`);
    expect(input).toContain('aria-invalid="false"');
  });

  it("al editar, rellena los campos con los datos del cargador", () => {
    const html = renderForm({
      id: "c1",
      name: "Wallbox Pro",
      brand: "Lebauto",
      power_kw: 22,
      connector_type: "Tipo 2",
      price_eur: 899,
      features: ["WiFi"],
      category: "business",
      warranty_years: 3,
    });
    expect(html).toContain('value="Wallbox Pro"');
    expect(html).toContain('value="Lebauto"');
    expect(html).toContain('value="22"');
    expect(html).toContain('value="899"');
    expect(html).toContain('value="3"');
    expect(html).toContain("Eliminar característica WiFi");
  });
});
