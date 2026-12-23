import { expect, it } from "vitest";
import { mainLocation, mainPhoneHref } from "./locations";

// T-23 · AC-37 (specs/001-lebauto.md).
it("AC-37: el teléfono de contacto es el de la sede de Madrid y su enlace va sin espacios", () => {
  expect(mainLocation.city).toBe("Madrid");
  expect(mainPhoneHref).toBe("tel:+34919494825");
});
