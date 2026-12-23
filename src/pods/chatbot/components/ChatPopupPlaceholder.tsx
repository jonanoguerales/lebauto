import { Bot as BotIcon, X as XIcon } from "lucide-react";
import { CardHeader } from "@/common/components/ui/card";
import {
  CHAT_POPUP_FRAME,
  CHAT_POPUP_HEADER,
  CHAT_POPUP_TITLE,
  chatPopupHeightClass,
} from "../chatbot.popup";

// Lo que se ve mientras se descarga el chunk del chat (D-22): el mismo marco, fondo y cabecera que el popup
// real, con burbujas de mensaje como skeleton. Es decorativo (`aria-hidden`): no recibe foco ni se anuncia; el
// foco llega al chat cuando el <dialog> real se abre.
export function ChatPopupSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="fixed inset-0 z-999 bg-black/30 backdrop-blur-xs" />
      <div className={`${CHAT_POPUP_FRAME} ${chatPopupHeightClass(false)} z-1000 flex`}>
        <CardHeader className={CHAT_POPUP_HEADER}>
          <div className={CHAT_POPUP_TITLE}>
            <BotIcon className="text-primary h-5 w-5" /> Agente Virtual Lebi
          </div>
          <div className="flex size-11 items-center justify-center">
            <XIcon className="h-4 w-4 text-gray-600 dark:text-gray-300" />
          </div>
        </CardHeader>
        <div className="flex-1 space-y-4 bg-white p-3 sm:p-4 dark:bg-gray-900">
          <div className="flex gap-2.5">
            <div className="mt-1 size-6 shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-70 w-[85%] sm:h-57 rounded-xl rounded-bl-none bg-slate-200 motion-safe:animate-pulse dark:bg-slate-700" />
          </div>
        </div>
        <div className="shrink-0 border-t bg-gray-50 p-3 sm:p-4 dark:bg-gray-800" />
      </div>
    </div>
  );
}

// Si el chunk no se puede descargar (sin conexión), el popup muestra el aviso en vez de romper la página.
// `next/dynamic` recuerda el fallo, así que se pide recargar para reintentar. No es modal: la página conserva su
// h1 y el título del aviso es un h2.
export function ChatPopupLoadError({ onClose }: { onClose: () => void }) {
  return (
    <div role="alert" className={`${CHAT_POPUP_FRAME} ${chatPopupHeightClass(false)} z-1000 flex`}>
      <CardHeader className={CHAT_POPUP_HEADER}>
        <h2 className={CHAT_POPUP_TITLE}>
          <BotIcon aria-hidden="true" className="text-primary h-5 w-5" /> Agente Virtual Lebi
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar chat"
          className="flex size-11 items-center justify-center rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          <XIcon aria-hidden="true" className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        </button>
      </CardHeader>
      <p className="p-4 text-sm">No hemos podido abrir el chat. Comprueba tu conexión y recarga la página.</p>
    </div>
  );
}
