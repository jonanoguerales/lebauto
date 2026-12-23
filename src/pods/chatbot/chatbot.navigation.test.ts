import { beforeEach, describe, expect, it, vi } from "vitest";
import { openChatPage, watchPage } from "./chatbot.navigation";

const router = { push: vi.fn(), replace: vi.fn() };
const clicks = new Set<(event: unknown) => void>();
const click = (onLink: boolean) => clicks.forEach((listener) => listener({ target: { closest: () => (onLink ? {} : null) } }));
const at = (url: string) => {
  const { pathname, search } = new URL(url, "https://lebauto.test");
  vi.stubGlobal("window", { location: { pathname, search } });
};

beforeEach(() => {
  vi.clearAllMocks();
  clicks.clear();
  vi.stubGlobal("document", {
    addEventListener: (_type: string, listener: (event: unknown) => void) => clicks.add(listener),
    removeEventListener: (_type: string, listener: (event: unknown) => void) => clicks.delete(listener),
  });
});

describe("openChatPage (AC-38)", () => {
  it("abre la página del paso", () => {
    at("/contacto");
    openChatPage(router, "/coches-segunda-mano?fuel=Di%C3%A9sel");
    expect(router.push).toHaveBeenCalledWith("/coches-segunda-mano?fuel=Di%C3%A9sel");
  });

  it("si ya se está en ella también navega, para anular otra navegación que venga de camino", () => {
    at("/coches-segunda-mano");
    openChatPage(router, "/coches-segunda-mano");
    expect(router.replace).toHaveBeenCalledWith("/coches-segunda-mano", { scroll: false });
  });
});

describe("watchPage (AC-38)", () => {
  it("se ha ido si la URL es otra, pero no si la abrió el propio chat", () => {
    at("/contacto");
    openChatPage(router, "/renting");
    const page = watchPage();
    expect(page.hasLeft()).toBe(false);
    at("/renting"); // llegó mientras se buscaba
    expect(page.hasLeft()).toBe(false);
    at("/cargadores");
    expect(page.hasLeft()).toBe(true);
  });

  it("se ha ido si pulsa un enlace que aún no ha cargado, y deja de escuchar al terminar", () => {
    at("/contacto");
    const page = watchPage();
    click(false);
    expect(page.hasLeft()).toBe(false);
    click(true);
    expect(page.hasLeft()).toBe(true);
    page.stop();
    expect(clicks.size).toBe(0);
  });
});
