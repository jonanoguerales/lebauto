import { describe, expect, it } from "vitest";
import { carImagePath } from "./dashboard-vehicles.storage";

// T-15c1a · AC-24 (borrar un vehículo borra sus imágenes), specs/001-lebauto.md. Solo rutas propias (D-12).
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

  it("ignora un id de coche que no es uuid", () => {
    expect(carImagePath(url("cars/x/abc.webp"), BASE, "x")).toBeNull();
  });
});
