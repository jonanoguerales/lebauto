import { GlobalChatButton } from "@/pods/chatbot";
import Footer from "./components/Footer";
import { Navbar } from "./components/navbar/Navbar";

// Marco de las páginas públicas. Es el único `<main>` de la página (las páginas no ponen el suyo).
export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header>
        <Navbar />
      </header>
      <main className="flex-1">{children}</main>
      <Footer />
      <GlobalChatButton />
    </>
  );
}
