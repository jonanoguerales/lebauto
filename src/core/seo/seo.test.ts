import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildPageMetadata, DEFAULT_SOCIAL_IMAGE } from "./metadata";
import { absoluteUrl, getSiteUrl } from "./site";

afterEach(() => vi.unstubAllEnvs());

// T-23 · AC-37 (specs/001-lebauto.md).
describe("dirección del sitio (AC-37)", () => {
  it("sale de NEXT_PUBLIC_SITE_URL, sin barra final", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com/");
    expect(getSiteUrl()).toBe("https://example.com");
    expect(absoluteUrl("/renting")).toBe("https://example.com/renting");
  });

  it.each([undefined, ""])("sin la variable (%j) usa la dirección por defecto", (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    expect(getSiteUrl()).toBe("https://lebauto.vercel.app");
  });

  it("una URL absoluta (foto de Storage) queda igual", () => {
    expect(absoluteUrl("https://cdn.example.com/a.webp")).toBe("https://cdn.example.com/a.webp");
  });
});

describe("buildPageMetadata (AC-37)", () => {
  it("canónica, nombre del sitio, idioma e imagen social por defecto, que existe en public/", () => {
    const metadata = buildPageMetadata({ title: "Contacto", description: "Escríbenos", path: "/contacto" });
    expect(metadata).toMatchObject({
      title: "Contacto",
      description: "Escríbenos",
      alternates: { canonical: "/contacto" },
      openGraph: { siteName: "Lebauto", locale: "es_ES", url: "/contacto", images: [DEFAULT_SOCIAL_IMAGE] },
    });
    expect(existsSync(join(process.cwd(), "public", DEFAULT_SOCIAL_IMAGE.url))).toBe(true);
  });

  it("usa la imagen propia de la página si la tiene", () => {
    const image = { url: "/coches/a.jpg", alt: "Un coche" };
    expect(buildPageMetadata({ title: "A", description: "B", path: "/a", image }).openGraph?.images).toEqual([image]);
  });
});
