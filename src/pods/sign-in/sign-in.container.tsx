import { SignIn } from "./sign-in.component";
import { toFormMessage, type SearchParams } from "./sign-in.mappers";

// Recibe los searchParams ya resueltos por la página y pinta el mensaje que dejó la acción (?error=…).
export function SignInContainer({ searchParams }: { searchParams: SearchParams }) {
  return <SignIn message={toFormMessage(searchParams)} />;
}
