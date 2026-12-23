import { expect, it } from "vitest";
import robots from "./robots";

// T-23 · AC-37 (specs/001-lebauto.md).
it("AC-37: robots.txt anuncia el sitemap y bloquea el dashboard y la API, pero no el login", () => {
  const { rules, sitemap } = robots();
  expect(rules).toEqual({ userAgent: "*", allow: "/", disallow: ["/dashboard", "/api"] });
  expect(sitemap).toMatch(/^https?:\/\/.+\/sitemap\.xml$/);
});
