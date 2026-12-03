import { SignInContainer } from "@/pods/sign-in";

// Exclusión deliberada de Cache Components: el mensaje de error (?error=…) tiene que llegar en el HTML para que se vea
// sin JavaScript (D-21). Dentro de <Suspense> llegaría en un fragmento oculto que solo muestra el JS. Revisar en la Fase 4.
export const instant = false;

export default async function Login({ searchParams }: PageProps<"/sign-in">) {
  return <SignInContainer searchParams={await searchParams} />;
}
