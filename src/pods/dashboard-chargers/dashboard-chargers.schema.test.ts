import { describe, expect, it } from "vitest";
import {
  chargerImageFileSchema,
  chargerImageUploadSchema,
  chargerSchema,
  updateChargerSchema,
} from "./dashboard-chargers.schema";

// T-01 · AC-8: los esquemas se migran a Zod 4 sin cambiar su comportamiento (venía de lib/validations.test.ts).
const validCharger = {
  name: "Wallbox Pro",
  power_kw: "7.4",
  connector_type: "Tipo 2",
  price_eur: "899",
  category: "home",
};

describe("chargerSchema (AC-8 · Zod 4)", () => {
  it("convierte los números que llegan como texto", () => {
    const result = chargerSchema.parse(validCharger);
    expect(result.power_kw).toBe(7.4);
    expect(result.price_eur).toBe(899);
    expect(result.features).toEqual([]);
  });

  it("trata los opcionales vacíos ('' o null) como no informados", () => {
    const result = chargerSchema.parse({
      ...validCharger,
      installation_cost_eur: "",
      efficiency: null,
      weight_kg: "",
      warranty_years: "",
      image_url: "",
    });
    expect(result.installation_cost_eur).toBeUndefined();
    expect(result.efficiency).toBeUndefined();
    expect(result.weight_kg).toBeUndefined();
    expect(result.warranty_years).toBeUndefined();
    expect(result.image_url).toBeUndefined();
  });

  it("acepta que falten las claves opcionales", () => {
    expect(chargerSchema.safeParse(validCharger).success).toBe(true);
  });

  it("valida los opcionales cuando vienen informados", () => {
    const result = chargerSchema.safeParse({
      ...validCharger,
      efficiency: "120",
      image_url: "no-es-una-url",
    });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((issue) => issue.message);
    expect(messages).toContain("La eficiencia debe estar entre 0 y 100.");
    expect(messages).toContain("Debe ser una URL válida.");
  });

  it("mantiene el mensaje de categoría obligatoria", () => {
    const result = chargerSchema.safeParse({ ...validCharger, category: undefined });
    expect(result.error?.issues[0]?.message).toBe("La categoría es obligatoria.");
  });
});

// T-15b · AC-25 (CRUD de cargadores) y D-12: el mismo esquema valida el diálogo y las Server Actions.
describe("chargerSchema en el servidor (T-15b AC-25)", () => {
  it("acepta la imagen ya guardada como ruta interna de /public (los cargadores existentes)", () => {
    expect(chargerSchema.safeParse({ ...validCharger, image_url: "/cargadores/cargador1.png" }).success).toBe(true);
  });

  it.each(["//evil.example/a.png", "/\\evil.example/a.png", "blob:http://localhost/1", "javascript:alert(1)", "data:image/png;base64,AA", "ftp://a.example/a.png"])(
    "rechaza %s (solo http(s) y rutas internas)",
    (image_url) => {
      expect(chargerSchema.safeParse({ ...validCharger, image_url }).success).toBe(false);
    },
  );

  it("acepta una URL https de Storage", () => {
    expect(chargerSchema.safeParse({ ...validCharger, image_url: "https://abc.supabase.co/storage/v1/object/public/car-images/x.png" }).success).toBe(true);
  });

  it("limita el nombre a 120 caracteres, como la tabla", () => {
    const result = chargerSchema.safeParse({ ...validCharger, name: "a".repeat(121) });
    expect(result.error?.issues[0]?.message).toBe("El nombre no puede superar los 120 caracteres.");
  });

  it("al editar exige un id uuid", () => {
    expect(updateChargerSchema.safeParse({ ...validCharger, id: "1" }).success).toBe(false);
    expect(updateChargerSchema.safeParse({ ...validCharger, id: crypto.randomUUID() }).success).toBe(true);
  });
});

describe("chargerImageFileSchema (T-15b AC-25)", () => {
  it.each(["image/jpeg", "image/png", "image/webp", "image/avif"])("acepta %s de hasta 5 MB", (contentType) => {
    expect(chargerImageFileSchema.safeParse({ contentType, size: 5 * 1024 * 1024 }).success).toBe(true);
  });

  it.each([
    [{ contentType: "image/svg+xml", size: 1000 }, "La imagen debe ser JPG, PNG, WebP o AVIF."],
    [{ contentType: "application/pdf", size: 1000 }, "La imagen debe ser JPG, PNG, WebP o AVIF."],
    [{ contentType: "image/png", size: 5 * 1024 * 1024 + 1 }, "La imagen no puede superar los 5 MB."],
    [{ contentType: "image/png", size: 0 }, "La imagen está vacía."],
  ])("rechaza %o con un mensaje en español", (input, message) => {
    expect(chargerImageFileSchema.safeParse(input).error?.issues[0]?.message).toBe(message);
  });

  it("el id del cargador, si viene, es un uuid", () => {
    const file = { contentType: "image/png", size: 1000 };
    expect(chargerImageUploadSchema.safeParse({ ...file, chargerId: "../cars" }).success).toBe(false);
    expect(chargerImageUploadSchema.safeParse(file).success).toBe(true);
  });
});
