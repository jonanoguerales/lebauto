import type { Metadata } from "next";
import { SignInContainer } from "@/pods/sign-in";

export const metadata: Metadata = { title: "Iniciar sesión", robots: { index: false, follow: false } };

export default function Login() {
  return <SignInContainer />;
}
