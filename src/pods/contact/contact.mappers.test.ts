import { describe, expect, it } from "vitest";
import { toContactFormValues } from "./contact.mappers";

// T-21a · AC-16, AC-18 (specs/001-lebauto.md): lectura del FormData del formulario de contacto.
describe("toContactFormValues (AC-16, AC-18)", () => {
  it("lee los cinco campos tal como llegan", () => {
    const formData = new FormData();
    formData.set("name", " Ana ");
    formData.set("surnames", "López");
    formData.set("email", "ana@example.com");
    formData.set("phone", "600000000");
    formData.set("message", "Hola, quiero información.");
    formData.set("otro", "se ignora");

    expect(toContactFormValues(formData)).toEqual({
      name: " Ana ",
      surnames: "López",
      email: "ana@example.com",
      phone: "600000000",
      message: "Hola, quiero información.",
    });
  });

  it("los campos ausentes o que no son texto quedan vacíos", () => {
    const formData = new FormData();
    formData.set("name", new Blob(["x"]), "fichero.txt");

    expect(toContactFormValues(formData)).toEqual({ name: "", surnames: "", email: "", phone: "", message: "" });
  });
});
