import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ENVIRONMENTAL_TAGS, parseEnvironmentalTag } from "./environmental-tag";

// T-22f3 · AC-9 (specs/001-lebauto.md): distintivo ambiental de la ficha y de las tarjetas.
describe("parseEnvironmentalTag (AC-9)", () => {
  it.each(ENVIRONMENTAL_TAGS)("reconoce %s y su dibujo existe en public/", (tag) => {
    expect(parseEnvironmentalTag(tag)).toBe(tag);
    expect(existsSync(join(process.cwd(), "public", "distintivos", `${tag}.svg`))).toBe(true);
  });

  it("admite espacios, minúsculas y «0»: en el dashboard es un campo libre", () => {
    expect(parseEnvironmentalTag(" eco ")).toBe("ECO");
    expect(parseEnvironmentalTag("0")).toBe("CERO");
  });

  it.each(["", "  ", "A", "Sin etiqueta", "../logo", null, undefined])("«%s» no es un distintivo", (value) => {
    expect(parseEnvironmentalTag(value)).toBeUndefined();
  });
});
