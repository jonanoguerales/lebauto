import { beforeEach, describe, expect, it, vi } from "vitest";
import { CAR_CONTACT_MESSAGES, initialCarContactState } from "../car-contact.vm";

// T-22g2 · AC-9, AC-16, AC-17, AC-18 (specs/001-lebauto.md): la acción valida en el servidor, lee el coche por su slug y
// envía 2 emails. Se sustituyen solo el transporte del correo y la lectura del coche: las plantillas son las reales.
const mocks = vi.hoisted(() => ({ sendCompanyMail: vi.fn(), sendMail: vi.fn(), getCarBySlug: vi.fn() }));

vi.mock("@/core/mail/transporter", () => ({ sendCompanyMail: mocks.sendCompanyMail, sendMail: mocks.sendMail }));
vi.mock("./car-detail.api", () => ({ getCarBySlug: mocks.getCarBySlug }));
vi.mock("@/core/env.public", () => ({ getPublicEnv: () => ({ NEXT_PUBLIC_SITE_URL: "https://example.com" }) }));

const { submitCarContactForm } = await import("./car-contact.actions");

const slug = "tesla-model-3-con-38500km-2021-1b3715a1";
const valid = {
  reason: "appointment",
  name: "Ana López",
  email: "ana@example.com",
  phone: "600000000",
  message: "Quiero verlo el sábado.",
};

const submit = (data: Record<string, string>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(data)) formData.set(key, value);
  return submitCarContactForm(initialCarContactState, formData);
};

const expectNoMail = () => {
  expect(mocks.sendCompanyMail).not.toHaveBeenCalled();
  expect(mocks.sendMail).not.toHaveBeenCalled();
};

describe("submitCarContactForm (AC-9, AC-16, AC-17, AC-18)", () => {
  beforeEach(() => {
    mocks.sendCompanyMail.mockReset().mockResolvedValue(undefined);
    mocks.sendMail.mockReset().mockResolvedValue(undefined);
    mocks.getCarBySlug.mockReset().mockResolvedValue({ brand: "Tesla", model: "Model 3", variant: null, car_images: [], features: [] });
  });

  it("con datos válidos envía el aviso con el coche y el motivo, y la confirmación, y vuelve a los valores de partida", async () => {
    // `carName` y `price` no son campos del formulario: lo que mande el navegador sobre el coche se ignora.
    const result = await submit({ ...valid, slug, carName: "Coche falso", price: "1" });

    expect(result).toEqual({ status: "success", message: CAR_CONTACT_MESSAGES.success });
    expect(mocks.getCarBySlug).toHaveBeenCalledExactlyOnceWith(slug);
    expect(mocks.sendCompanyMail).toHaveBeenCalledTimes(1);
    const company = mocks.sendCompanyMail.mock.calls[0][0];
    expect(company.subject).toBe("Cita para ver el coche: Tesla Model 3 - Ana López");
    expect(company.html).toContain(`https://example.com/coches-segunda-mano/${slug}`);
    expect(company.html).not.toContain("Coche falso");
    expect(mocks.sendMail).toHaveBeenCalledTimes(1);
    expect(mocks.sendMail.mock.calls[0][0]).toMatchObject({
      to: "ana@example.com",
      subject: "Hemos recibido tu solicitud: Tesla Model 3",
    });
  });

  it("con datos inválidos devuelve los errores por campo y los valores, sin leer el coche ni tocar el correo", async () => {
    const sent = { ...valid, name: "A", email: "ana@" };

    expect(await submit({ ...sent, slug })).toEqual({
      status: "error",
      fieldErrors: {
        name: ["Escribe tu nombre (al menos 2 caracteres)."],
        email: ["Escribe un email válido, por ejemplo nombre@dominio.es."],
      },
      values: sent,
    });
    expect(mocks.getCarBySlug).not.toHaveBeenCalled();
    expectNoMail();
  });

  it("un envío vacío marca los cinco campos", async () => {
    const result = await submit({});
    expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(["email", "message", "name", "phone", "reason"]);
    expectNoMail();
  });

  it("un slug que no existe da el error genérico, conserva los valores y no envía nada", async () => {
    mocks.getCarBySlug.mockResolvedValue(null);
    expect(await submit({ ...valid, slug: "no-existe" })).toEqual({
      status: "error",
      message: CAR_CONTACT_MESSAGES.failure,
      values: valid,
    });
    expectNoMail();
  });

  it.each<Record<string, string>>([{}, { slug: "../dashboard" }, { slug: "<script>" }])("un slug ausente o mal formado (%o) no llega a la base de datos", async (extra) => {
    expect(await submit({ ...valid, ...extra })).toMatchObject({ status: "error", message: CAR_CONTACT_MESSAGES.failure });
    expect(mocks.getCarBySlug).not.toHaveBeenCalled();
    expectNoMail();
  });

  it("si falla el correo devuelve el error genérico, conserva los valores y no registra datos personales", async () => {
    mocks.sendCompanyMail.mockRejectedValue(new Error("SMTP caído para ana@example.com"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await submit({ ...valid, slug })).toEqual({ status: "error", message: CAR_CONTACT_MESSAGES.failure, values: valid });
    expect(mocks.sendMail).not.toHaveBeenCalled();
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain("ana@example.com");
    consoleError.mockRestore();
  });

  it("escapa en el HTML lo que escribe el usuario", async () => {
    await submit({ ...valid, slug, name: "<b>Ana</b>", message: `<script>alert("x")</script>` });
    const { html } = mocks.sendCompanyMail.mock.calls[0][0];
    expect(html).toContain("&lt;b&gt;Ana&lt;/b&gt;");
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(html).not.toMatch(/<b>|<script/);
  });
});
