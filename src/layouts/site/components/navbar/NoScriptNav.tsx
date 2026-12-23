import Link from "next/link";
import { NAV_ITEMS } from "./nav-items";

// Enlaces del menú dentro del pie, solo sin JavaScript: en los navegadores sin Invoker Commands (Safari < 26.2,
// Firefox < 144) el botón «Abrir menú» no puede abrir el <dialog> y no habría otra forma de llegar a esas páginas.
export function NoScriptNav({ linkClassName }: { linkClassName: string }) {
  return (
    <noscript>
      <nav aria-label="Páginas del sitio" className="mb-8 lg:hidden">
        <ul className="flex flex-wrap gap-x-6">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={linkClassName}>
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </noscript>
  );
}
