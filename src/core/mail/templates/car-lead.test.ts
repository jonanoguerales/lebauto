import { describe, expect, it } from "vitest";
import { escapeHtml } from "../escape-html";
import { carLeadClientEmail, carLeadCompanyEmail } from "./car-lead";

// T-22g2 · AC-9, AC-16, AC-18 (specs/001-lebauto.md): emails de la solicitud desde la ficha de un coche.
const lead = {
  car: { name: "Tesla Model 3 Gran Autonomía", path: "/coches-segunda-mano/tesla-model-3-1b3715a1" },
  reason: "Cita para ver el coche",
  name: "Ana López",
  email: "ana@example.com",
  phone: "600000000",
  message: "¿Puedo verlo el sábado?",
};

describe("emails de la solicitud de la ficha (AC-9, AC-16, AC-18)", () => {
  it("escapeHtml escapa los cinco caracteres especiales y deja el resto igual", () => {
    expect(escapeHtml(`<a href="x">Ñ & 'y'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;Ñ &amp; &#39;y&#39;&lt;/a&gt;");
  });

  it("el aviso identifica el coche y el motivo, y lleva todos los datos y el enlace a la ficha", () => {
    const { subject, html } = carLeadCompanyEmail(lead, "https://example.com");
    expect(subject).toBe("Cita para ver el coche: Tesla Model 3 Gran Autonomía - Ana López");
    for (const value of [lead.car.name, lead.reason, lead.name, lead.email, lead.phone, lead.message]) {
      expect(html).toContain(value);
    }
    expect(html).toContain('<a href="https://example.com/coches-segunda-mano/tesla-model-3-1b3715a1">');
  });

  it("sin URL pública del sitio muestra la ruta de la ficha, sin enlace", () => {
    const { html } = carLeadCompanyEmail(lead);
    expect(html).toContain(lead.car.path);
    expect(html).not.toContain("<a ");
  });

  it("los datos del usuario van escapados en el aviso", () => {
    const attack = `<img src=x onerror="alert(1)">`;
    const { html } = carLeadCompanyEmail({ ...lead, name: attack, email: attack, phone: attack, message: attack });
    expect(html).not.toContain("<img");
    expect(html.split(escapeHtml(attack))).toHaveLength(5);
  });

  it("la confirmación nombra el coche y el motivo, sin repetir lo que escribió el usuario", () => {
    const { subject, html } = carLeadClientEmail(lead);
    expect(subject).toBe("Hemos recibido tu solicitud: Tesla Model 3 Gran Autonomía");
    expect(html).toContain("Cita para ver el coche");
    for (const value of [lead.name, lead.email, lead.phone, lead.message]) expect(html).not.toContain(value);
  });
});
