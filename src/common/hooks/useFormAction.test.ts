import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useFormAction } from "./useFormAction";

// T-22f2 · AC-18 (specs/001-lebauto.md): en el servidor tiene que llegar a React la Server Action original. React solo
// deja en el HTML los campos con los que el <form> se envía sin JavaScript si la acción trae `$$FORM_ACTION`, como las
// referencias que genera Next; el envoltorio del navegador no lo tiene.
type State = { status: string };
const initialState: State = { status: "idle" };

function serverAction() {
  const action = async (prev: State) => prev;
  const reference = Object.assign(action, {
    $$FORM_ACTION: () => ({ name: "$ACTION_ID_prueba", method: "POST", encType: "multipart/form-data", data: null }),
    $$IS_SIGNATURE_EQUAL: () => false,
  });
  // Las referencias de servidor siguen siéndolo al enlazarles el estado inicial, que es lo que hace React aquí.
  return Object.assign(reference, { bind: () => reference });
}

function Form({ action }: { action: (prev: State) => Promise<State> }) {
  const [, formAction] = useFormAction<State>(action, () => ({ status: "error" }), initialState);
  return createElement("form", { action: formAction }, createElement("button", null, "Enviar"));
}

describe("useFormAction en el servidor (AC-18)", () => {
  it("entrega la acción original: el formulario se puede enviar sin JavaScript", () => {
    const html = renderToStaticMarkup(createElement(Form, { action: serverAction() }));
    expect(html).toMatch(/<form[^>]*method="POST"/i);
    expect(html).toContain('name="$ACTION_ID_prueba"');
  });
});
