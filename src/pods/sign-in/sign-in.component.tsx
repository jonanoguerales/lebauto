import type { Message } from "@/common/components/FormMessage";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SignInForm } from "./components/SignInForm";

export function SignIn({ message }: { message: Message | null }) {
  return (
    <>
      <section className="group min-w-64 ">
        <Link
          href="/"
          className="inline-flex items-center hover:text-black/70 mb-8"
        >
          <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-2" />
          Volver a inicio
        </Link>
      </section>
      <SignInForm message={message} />
    </>
  );
}
