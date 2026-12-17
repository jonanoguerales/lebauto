import { SignIn } from "./sign-in.component";

// Sin datos de la petición: los errores del login los devuelve la Server Action (useActionState), no la URL.
export function SignInContainer() {
  return <SignIn />;
}
