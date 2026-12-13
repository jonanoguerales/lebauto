import { describe, expect, it } from "vitest";
import { buildCarImagePath, carImagePath, isUploadForCar } from "./dashboard-vehicles.storage";

// T-15c1a/T-15c2a · AC-24 (imágenes de un vehículo), specs/001-lebauto.md. Solo rutas propias (D-12).
const BASE = "https://abc.supabase.co";
const ID = "1b3715a1-1bf7-4cdd-ae44-0361e3c540f2";
const OTHER = "9b2d4e61-1c3f-4a5b-8e7d-2f0a1b3c4d5e";
const url = (path: string) => `${BASE}/storage/v1/object/public/car-images/${path}`;

describe("carImagePath (AC-24)", () => {
  it.each(["sm70klna6a.webp", "07ojcp1zzfve.jpg", "a.jpeg", "abc123.png", "x9.avif"])(
    "reconoce una imagen de la carpeta del coche (%s)",
    (file) => expect(carImagePath(url(`cars/${ID}/${file}`), BASE, ID)).toBe(`cars/${ID}/${file}`),
  );

  it.each([
    ["otro coche", url(`cars/${OTHER}/abc.webp`)],
    ["un cargador", url(`chargers/${ID}/abc.webp`)],
    ["otro origen", `https://evil.example/storage/v1/object/public/car-images/cars/${ID}/abc.webp`],
    ["otro bucket", `${BASE}/storage/v1/object/public/otro/cars/${ID}/abc.webp`],
    ["subcarpeta", url(`cars/${ID}/sub/abc.webp`)],
    ["`..`", url(`cars/${ID}/../${OTHER}/abc.webp`)],
    ["`%`", url(`cars/${ID}/a%2Fb.webp`)],
    ["query", `${url(`cars/${ID}/abc.webp`)}?x=1`],
    ["hash", `${url(`cars/${ID}/abc.webp`)}#x`],
    ["extensión no admitida", url(`cars/${ID}/abc.svg`)],
    ["mayúsculas", url(`cars/${ID}/ABC.webp`)],
    ["nombre demasiado largo", url(`cars/${ID}/abcdefghijklmn.webp`)],
    ["ruta de /public", "/images/coche.webp"],
    ["blob:", "blob:https://abc.supabase.co/123"],
  ])("ignora %s", (_, value) => expect(carImagePath(value, BASE, ID)).toBeNull());

  it("reconoce también el formato de la subida firmada y un id de coche en mayúsculas (T-15c2a)", () => {
    const file = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d.avif";
    expect(carImagePath(url(`cars/${ID}/${file}`), BASE, ID.toUpperCase())).toBe(`cars/${ID}/${file}`);
  });

  it("ignora un id de coche que no es uuid", () => {
    expect(carImagePath(url("cars/x/abc.webp"), BASE, "x")).toBeNull();
  });
});

const UPLOAD = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const PREFIX = "/storage/v1/object/public/car-images";
// URL que el navegador normaliza a la carpeta del coche: solo vale la forma canónica (D-12, vuelta 2 de T-15c2a).
const NON_CANONICAL: [string, string][] = [
  ["`..` codificado desde otro coche", `${BASE}${PREFIX}/cars/${OTHER}/%2e%2e/${ID}/${UPLOAD}.png`],
  ["`..` codificado dentro del coche", `${BASE}${PREFIX}/cars/${ID}/x/%2e%2e/${UPLOAD}.png`],
  ["`./`", `${BASE}${PREFIX}/cars/${ID}/./${UPLOAD}.png`],
  ["host en mayúsculas", `HTTPS://ABC.SUPABASE.CO${PREFIX}/cars/${ID}/${UPLOAD}.png`],
  ["puerto explícito", `https://abc.supabase.co:443${PREFIX}/cars/${ID}/${UPLOAD}.png`],
  ["barras invertidas", `${BASE}${PREFIX.replaceAll("/", "\\")}\\cars\\${ID}\\${UPLOAD}.png`],
];

describe("buildCarImagePath (AC-24, T-15c2a)", () => {
  it("usa la carpeta del coche, el id del fichero y la extensión del tipo, en minúsculas", () => {
    expect(buildCarImagePath(ID.toUpperCase(), "image/jpeg", UPLOAD.toUpperCase())).toBe(`cars/${ID}/${UPLOAD}.jpg`);
    expect(buildCarImagePath(ID, "image/webp", UPLOAD)).toBe(`cars/${ID}/${UPLOAD}.webp`);
  });
});

describe("isUploadForCar (AC-24, D-12, T-15c2a)", () => {
  it("acepta solo una subida firmada a la carpeta de ese coche", () => {
    expect(isUploadForCar(url(`cars/${ID}/${UPLOAD}.png`), BASE, ID)).toBe(true);
  });

  it.each([
    ["formato antiguo", url(`cars/${ID}/sm70klna6a.webp`)],
    ["otro coche", url(`cars/${OTHER}/${UPLOAD}.png`)],
    ["carpeta temp", url(`cars/temp-123/${UPLOAD}.png`)],
    ["un cargador", url(`chargers/${ID}/${UPLOAD}.png`)],
    ["jpeg (la subida usa jpg)", url(`cars/${ID}/${UPLOAD}.jpeg`)],
    ["otro origen", `https://evil.example/storage/v1/object/public/car-images/cars/${ID}/${UPLOAD}.png`],
    ["query", `${url(`cars/${ID}/${UPLOAD}.png`)}?v=1`],
    ["no es URL", "no es una url"],
    ...NON_CANONICAL,
  ])("rechaza %s", (_, value) => expect(isUploadForCar(value, BASE, ID)).toBe(false));

  it.each(NON_CANONICAL)("carImagePath tampoco reconoce %s (no se borraría el fichero de otra URL)", (_, value) => {
    expect(carImagePath(value, BASE, ID)).toBeNull();
  });
});
