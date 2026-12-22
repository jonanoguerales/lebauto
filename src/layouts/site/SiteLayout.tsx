import { GlobalChatButton } from "@/pods/chatbot";
import Footer from "./components/Footer";
import { Navbar } from "./components/navbar/Navbar";

// Marco de las páginas públicas. Es el único `<main>` de la página (las páginas no ponen el suyo).
// El primer elemento enfocable es «Saltar al contenido», que lleva el foco al `<main>` (tabIndex -1 para que lo
// reciba sin entrar en el orden de tabulación; sin contorno porque no es un control).
export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <header>
        <Navbar />
      </header>
      <main id="contenido" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
      <Footer />
      <GlobalChatButton />
    </>
  );
}
