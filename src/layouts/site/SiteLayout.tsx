// El botón del chat es del chatbot: se queda junto a él hasta que T-11 lo lleve a `pods/chatbot`
// y entonces este import pasará a ser el barrel del pod.
import GlobalChatButton from "@/components/GlobalChatButton";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";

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
