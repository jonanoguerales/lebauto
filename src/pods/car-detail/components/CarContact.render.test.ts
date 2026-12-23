import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { CarDetail } from "../car-detail.vm";
import CarContact from "./CarContact";
import CarFinancingSimulator from "./CarFinancingSimulator";

vi.mock("../api/car-contact.actions", () => ({ submitCarContactForm: vi.fn() }));

// T-22g2 · AC-9, AC-17, AC-18 (specs/001-lebauto.md): HTML del formulario y de los botones de la ficha (sin JavaScript).
const car: CarDetail = {
  slug: "tesla-model-3-1b3715a1", brand: "Tesla", model: "Model 3", condition: "Seminuevo", images: [], features: [],
  year: 2021, mileage: 38500, fuel: "Eléctrico", transmission: "Automático", color: "Blanco", doors: 4,
  bodyType: "Berlina", environmentalTag: "CERO", price: 31900, ivaDeductible: false,
  dealershipName: "Lebauto Centro", dealershipPhone: "+34 912 34 56 78",
};
const render = (data: CarDetail = car) => renderToStaticMarkup(createElement(CarContact, { car: data }));
const linkWith = (html: string, text: string) => html.match(/<a [\s\S]*?<\/a>/g)?.find((link) => link.includes(text));

describe("AC-9 · contacto de la ficha", () => {
  it("cada campo tiene nombre, etiqueta y es obligatorio, y del coche solo viaja el slug", () => {
    const html = render();
    for (const field of ["reason", "name", "email", "phone", "message"]) {
      const control = html.match(new RegExp(`<(input|select|textarea)[^>]* name="${field}"[^>]*>`))?.[0];
      expect(control).toContain(`id="car-contact-${field}"`);
      expect(control).toContain('required=""');
      expect(html).toContain(`for="car-contact-${field}"`);
    }
    expect(html.match(/<input type="hidden"[^>]*>/g)).toEqual(['<input type="hidden" name="slug" value="tesla-model-3-1b3715a1"/>']);
  });

  it("ofrece los tres motivos, con «información» elegido, y el mensaje de partida nombra el coche", () => {
    const html = render();
    expect(html.match(/<option/g)).toHaveLength(3);
    expect(html).toContain('<option value="information" selected="">');
    expect(html).toContain("estoy interesado en el Tesla Model 3. ¿Podrían");
  });

  it("«Llamar» es un enlace tel: al concesionario del coche; sin teléfono no se muestra", () => {
    expect(linkWith(render(), "Llamar")).toContain('href="tel:+34912345678"');
    expect(render({ ...car, dealershipPhone: undefined })).not.toContain("Llamar");
  });

  it("«Email», «Reservar cita» y «Quiero esta financiación» son enlaces al formulario, sin botones anidados", () => {
    const simulator = renderToStaticMarkup(createElement(CarFinancingSimulator, { price: 31900 }));
    for (const link of [linkWith(render(), "Email"), linkWith(render(), "Reservar cita"), linkWith(simulator, "FINANCIACIÓN")]) {
      expect(link).toContain('href="#car-contact-reason"');
      expect(link).not.toContain("<button");
    }
  });
});
