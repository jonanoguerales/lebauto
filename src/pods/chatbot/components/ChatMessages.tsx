import { BotMessageSquare, Loader2, UserCircle2 } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { CardContent } from "@/common/components/ui/card";
import { cn } from "@/common/helpers/cn";
import { CHAT_QUESTION_ID } from "../chatbot.dialog";
import type { ChatButtonOption, ChatMessageInStore } from "../chatbot.vm";
import { ChatText } from "./ChatText";

export interface ChatMessageWithLoading extends ChatMessageInStore {
  isLoadingAction?: boolean;
}

interface ChatMessagesProps {
  ref: React.Ref<HTMLDivElement>;
  messages: ChatMessageWithLoading[];
  disabled: boolean;
  onOptionClick: (option: ChatButtonOption) => void;
  onLinkOpen?: () => void;
}

// Espera de la IA con la forma de un mensaje (D-22). En colores forzados el fondo desaparecería: por eso `forced-color-adjust`.
function AnswerSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-2 py-1.5 motion-safe:animate-pulse *:h-3 *:rounded-full *:bg-slate-400 *:forced-color-adjust-none dark:*:bg-slate-500">
      <div className="w-48" />
      <div className="w-32" />
    </div>
  );
}

// Conversación: `role="log"` (técnica ARIA23 de las WCAG para chats) anuncia solo lo que se añade, sin interrumpir.
// Se enfoca con el tabulador para recorrerla con las flechas. `relative`: contiene los textos `sr-only`, que son
// `absolute` y, si no, desbordarían el diálogo.
export function ChatMessages({ ref, messages, disabled, onOptionClick, onLinkOpen }: ChatMessagesProps) {
  const lastBotIndex = messages.findLastIndex((message) => message.sender === "bot");

  return (
    <CardContent
      ref={ref}
      role="log"
      aria-label="Conversación con Lebi"
      tabIndex={0}
      data-chat-focus="log"
      className="relative flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-4 motion-safe:scroll-smooth bg-white dark:bg-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
    >
      {messages.map((m, index) => (
        // La respuesta de la IA no se lee a trozos: el texto que llega no se anuncia y, al acabar, otra `key` pone un elemento
        // nuevo, que el registro anuncia entero.
        <div key={m.isTyping ? `${m.id}-typing` : m.id} className={cn("flex gap-2.5", m.sender === "user" ? "justify-end" : "justify-start")}>
          {m.sender === "bot" && <BotMessageSquare aria-hidden="true" className="h-6 w-6 text-primary shrink-0 mt-1" />}
          <div
            className={cn(
              "max-w-[85%] p-3 rounded-xl shadow-xs wrap-break-word",
              m.sender === "user"
                ? "bg-slate-600 text-white rounded-br-none"
                : "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100 rounded-bl-none",
            )}
          >
            {m.isLoadingAction ? (
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                <p><span className="sr-only">Lebi: </span>{m.text}</p>
              </div>
            ) : (
              // `div` y no `p`: el mensaje puede llevar listas.
              <div id={index === lastBotIndex ? CHAT_QUESTION_ID : undefined} className="text-sm leading-relaxed whitespace-pre-wrap">
                <span className="sr-only">{m.sender === "user" ? "Tú: " : m.isTyping ? "Lebi está respondiendo: " : "Lebi: "}</span>
                {m.isTyping ? (
                  <div aria-live="off">{m.text ? <ChatText text={m.text} partial onLinkOpen={onLinkOpen} /> : <AnswerSkeleton />}</div>
                ) : m.sender === "bot" ? (
                  // La de la IA puede quedarse a medias también al acabar: detenida, cortada o por su longitud.
                  <ChatText text={m.text} partial={m.question !== undefined} onLinkOpen={onLinkOpen} />
                ) : (
                  m.text
                )}
                {m.notice && <p className="mt-2 border-t border-slate-400 pt-2 text-xs italic">{m.notice}</p>}
              </div>
            )}

            {m.sender === "bot" && m.buttons && m.buttons.length > 0 && !m.isLoadingAction && (
              // `aria-live="off"`: las opciones se leen al llegar con el foco, no dentro del anuncio del mensaje.
              <div role="group" aria-label="Opciones de respuesta" aria-live="off" className="mt-3 flex flex-wrap gap-2">
                {m.buttons.map((button, btnIdx) => (
                  <Button
                    key={`${button.value || button.label}-${btnIdx}`}
                    size="sm"
                    data-chat-focus="option"
                    className="h-auto min-h-11 py-2 px-3 text-sm text-center bg-[#5c7081] hover:bg-[#4c5d6b] text-white border-0 grow basis-[calc(50%-0.25rem)] focus-visible:ring-foreground"
                    onClick={() => onOptionClick(button)}
                    disabled={disabled}
                  >
                    {button.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
          {m.sender === "user" && <UserCircle2 aria-hidden="true" className="h-6 w-6 text-gray-500 shrink-0 mt-1" />}
        </div>
      ))}
    </CardContent>
  );
}
