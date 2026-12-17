import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SignInForm } from "./components/SignInForm";

export function SignIn() {
  return (
    <>
      <section className="group min-w-64 ">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center hover:text-muted-foreground mb-8"
        >
          <ArrowLeft aria-hidden="true" className="mr-2 h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-2" />
          Volver a inicio
        </Link>
      </section>
      <SignInForm />
    </>
  );
}
