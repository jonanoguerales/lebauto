import "react";

// Invoker Commands (`command` / `commandfor`): React 19.3 los pasa al DOM tal cual (en minúsculas), pero
// @types/react aún no los declara. Se usan en el menú móvil para que el <dialog> se abra y se cierre sin JavaScript.
declare module "react" {
  interface ButtonHTMLAttributes<T> extends HTMLAttributes<T> {
    command?: "show-modal" | "close" | "request-close" | "show-popover" | "hide-popover" | "toggle-popover";
    commandfor?: string;
  }
}
