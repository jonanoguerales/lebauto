import { useActionState } from "react";
import { withActionFailure, type FormAction } from "../helpers/action-failure";

/**
 * `useActionState` para los formularios que envían a una Server Action: si la llamada falla en el navegador, el estado
 * pasa a ser el de `onFailure` y la página sigue ahí. En el servidor se usa la acción tal cual, porque solo una Server
 * Action deja en el HTML los campos ocultos con los que el <form> se envía sin JavaScript; un envoltorio los quitaría.
 */
export function useFormAction<State>(
  action: FormAction<State>,
  onFailure: (formData: FormData) => State,
  initialState: Awaited<State>,
  permalink?: string,
) {
  const reducer = typeof window === "undefined" ? action : withActionFailure(action, onFailure);
  return useActionState<State, FormData>(reducer, initialState, permalink);
}
