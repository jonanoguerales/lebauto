import { expect, it } from "vitest";
import { catalogSearchHref } from "./catalog-search";

it("AC-38: el enlace al catálogo codifica los valores y omite los filtros vacíos", () => {
  expect(catalogSearchHref()).toBe("/coches-segunda-mano");
  expect(catalogSearchHref({ color: "Gris / Plata", fuel: "Diésel", brand: undefined })).toBe(
    "/coches-segunda-mano?fuel=Di%C3%A9sel&color=Gris+%2F+Plata",
  );
});
