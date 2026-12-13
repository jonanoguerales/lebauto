import { describe, expect, it } from "vitest";
import {
  buildChargerImagePath,
  chargerImagePath,
  isUploadForCharger,
  parseChargerImageUrl,
  replacedChargerImagePath,
} from "./dashboard-chargers.storage";

// T-15b · AC-25 (imagen del cargador) y D-12: rutas de Storage y qué imagen puede guardar o borrar cada cargador.
const BASE = "https://abc.supabase.co";
const C1 = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
const C2 = "9b2d4e61-1c3f-4a5b-8e7d-2f0a1b3c4d5e";
const F1 = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const F2 = "1b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e";
const ours = (path: string) => `${BASE}/storage/v1/object/public/car-images/${path}`;

describe("buildChargerImagePath (T-15b AC-25)", () => {
  it("sigue la convención chargers/<carpeta>/<id>.<ext> con la extensión del tipo", () => {
    expect(buildChargerImagePath(C1, "image/jpeg", F1)).toBe(`chargers/${C1}/${F1}.jpg`);
    expect(buildChargerImagePath("temp-1", "image/webp", F2)).toBe(`chargers/temp-1/${F2}.webp`);
  });

  it("lo que construye es justo lo que se reconoce como imagen nuestra", () => {
    const path = buildChargerImagePath(C1, "image/avif", F1);
    expect(parseChargerImageUrl(ours(path), BASE)).toEqual({ path, folder: C1 });
  });
});

describe("chargerImagePath (T-15b AC-25, D-12)", () => {
  it("devuelve la ruta en el bucket de una imagen nuestra de chargers/", () => {
    expect(chargerImagePath(ours(`chargers/${C1}/${F1}.png`), BASE)).toBe(`chargers/${C1}/${F1}.png`);
    expect(chargerImagePath(ours(`chargers/temp-123/${F1}.png`), BASE)).toBe(`chargers/temp-123/${F1}.png`);
  });

  it.each([
    ["vacía", undefined],
    ["de /public", "/cargadores/cargador1.png"],
    ["local", "blob:http://localhost/1"],
    ["de otro dominio", `https://evil.example/storage/v1/object/public/car-images/chargers/${C1}/${F1}.png`],
    ["de un coche", ours(`cars/${C1}/${F1}.png`)],
    ["que sale de chargers/", ours(`chargers/%2E%2E/cars/${F1}.png`)],
    ["con un porcentaje mal formado (no lanza)", ours("chargers/a%E0.png")],
    ["con un nombre que no generamos", ours(`chargers/${C1}/foto.png`)],
    ["con otra extensión", ours(`chargers/${C1}/${F1}.svg`)],
    ["con query", `${ours(`chargers/${C1}/${F1}.png`)}?x=1`],
    ["con fragmento", `${ours(`chargers/${C1}/${F1}.png`)}#x`],
    ["con usuario", ours(`chargers/${C1}/${F1}.png`).replace("https://", "https://user@")],
  ])("ignora una URL %s", (_, url) => {
    expect(chargerImagePath(url, BASE)).toBeNull();
  });
});

describe("isUploadForCharger (T-15b AC-25, D-12)", () => {
  it("un cargador nuevo solo acepta subidas a chargers/temp-*", () => {
    expect(isUploadForCharger(ours(`chargers/temp-1/${F1}.png`), BASE, null)).toBe(true);
    expect(isUploadForCharger(ours(`chargers/${C1}/${F1}.png`), BASE, null)).toBe(false);
  });

  it("uno existente solo acepta su carpeta, no la de otro cargador ni temp-*", () => {
    expect(isUploadForCharger(ours(`chargers/${C1}/${F1}.png`), BASE, C1)).toBe(true);
    expect(isUploadForCharger(ours(`chargers/${C2}/${F1}.png`), BASE, C1)).toBe(false);
    expect(isUploadForCharger(ours(`chargers/temp-1/${F1}.png`), BASE, C1)).toBe(false);
    expect(isUploadForCharger("/cargadores/cargador1.png", BASE, C1)).toBe(false);
  });
});

describe("replacedChargerImagePath (T-15b AC-25, antes isStoredImage)", () => {
  const stored = ours(`chargers/${C1}/${F1}.png`);

  it("al reemplazar o quitar la imagen guardada, la devuelve para borrarla", () => {
    expect(replacedChargerImagePath(stored, ours(`chargers/${C1}/${F2}.png`), BASE)).toBe(`chargers/${C1}/${F1}.png`);
    expect(replacedChargerImagePath(stored, null, BASE)).toBe(`chargers/${C1}/${F1}.png`);
  });

  it("no borra nada si se conserva, si no había o si no es nuestra", () => {
    expect(replacedChargerImagePath(stored, stored, BASE)).toBeNull();
    expect(replacedChargerImagePath(null, stored, BASE)).toBeNull();
    expect(replacedChargerImagePath("/cargadores/cargador1.png", stored, BASE)).toBeNull();
  });
});

describe("solo la forma canónica de la URL (D-12, T-15c2a vuelta 2)", () => {
  const PREFIX = "/storage/v1/object/public/car-images";
  it.each([
    ["`..` codificado desde otro cargador", `${BASE}${PREFIX}/chargers/${C2}/%2e%2e/${C1}/${F1}.png`],
    ["`..` codificado dentro del cargador", `${BASE}${PREFIX}/chargers/${C1}/x/%2e%2e/${F1}.png`],
    ["`./`", `${BASE}${PREFIX}/chargers/${C1}/./${F1}.png`],
    ["host en mayúsculas", `HTTPS://ABC.SUPABASE.CO${PREFIX}/chargers/${C1}/${F1}.png`],
    ["puerto explícito", `https://abc.supabase.co:443${PREFIX}/chargers/${C1}/${F1}.png`],
    ["barras invertidas", `${BASE}${PREFIX.replaceAll("/", "\\")}\\chargers\\${C1}\\${F1}.png`],
  ])("rechaza %s para guardar y para borrar", (_, url) => {
    expect(parseChargerImageUrl(url, BASE)).toBeNull();
    expect(isUploadForCharger(url, BASE, C1)).toBe(false);
    expect(chargerImagePath(url, BASE)).toBeNull();
  });

  it("la URL canónica sigue valiendo", () => {
    expect(isUploadForCharger(ours(`chargers/${C1}/${F1}.png`), BASE, C1)).toBe(true);
  });
});
