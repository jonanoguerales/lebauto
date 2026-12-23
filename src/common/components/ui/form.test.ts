import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "./form";

// T-22f1 · AC-31 (specs/001-lebauto.md): `aria-describedby` solo enlaza con textos que están en la página.
interface Options {
  description?: boolean;
  message?: boolean;
  error?: string;
}

function renderField({ description = false, message = true, error }: Options) {
  function Harness() {
    const form = useForm({ defaultValues: { name: "" } });
    if (error) form.control._formState.errors = { name: { type: "custom", message: error } };
    const field = createElement(FormField, {
      name: "name",
      render: () =>
        createElement(
          FormItem,
          null,
          createElement(FormLabel, null, "Nombre"),
          createElement(FormControl, null, createElement("input")),
          // La ayuda puede ir dentro de otro elemento, como en las casillas del formulario de vehículos.
          description ? createElement("div", null, createElement(FormDescription, null, "Ayuda")) : null,
          message ? createElement(FormMessage) : null,
        ),
    } as never) as ReactNode;
    return createElement(Form, { ...form, children: field } as never);
  }
  const html = renderToStaticMarkup(createElement(Harness));
  const describedBy = html.match(/aria-describedby="([^"]*)"/)?.[1].split(" ") ?? [];
  const textOf = (id: string) => html.match(new RegExp(`<p[^>]*id="${id}"[^>]*>([^<]*)`))?.[1];
  return { html, texts: describedBy.map(textOf) };
}

describe("FormControl (T-22f1 AC-31)", () => {
  it("sin ayuda ni error no lleva aria-describedby", () => {
    expect(renderField({}).html).not.toContain("aria-describedby");
  });

  it("enlaza con la ayuda y, mientras hay error, también con su mensaje", () => {
    expect(renderField({ description: true }).texts).toEqual(["Ayuda"]);
    expect(renderField({ error: "Falta el nombre" }).texts).toEqual(["Falta el nombre"]);
    expect(renderField({ description: true, error: "Falta el nombre" }).texts).toEqual(["Ayuda", "Falta el nombre"]);
  });

  it("con error pero sin un sitio donde mostrarlo no enlaza con nada", () => {
    const { html } = renderField({ message: false, error: "Falta el nombre" });
    expect(html).toContain('aria-invalid="true"');
    expect(html).not.toContain("aria-describedby");
  });
});
