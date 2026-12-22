"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Bot } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/common/components/ui/tooltip";
import { CHAT_DIALOG_ID } from "../chatbot.popup";
import { ChatPopupLoadError, ChatPopupSkeleton } from "./ChatPopupPlaceholder";

// El popup (ChatBot, store y flujos) va en un chunk aparte que no está en la primera carga (T-20c). Se pide
// por intención (ratón encima, foco o pulsación) y, como muy tarde, al abrir. Mientras llega se ve el skeleton
// con la forma del popup. Mismo especificador en el loader y en la precarga: comparten chunk y descarga.
const loadChatPopup = () => import("./ChatBotPopupWrapper");
const ChatBotPopup = dynamic(() => loadChatPopup().catch(() => ChatPopupLoadError), {
  ssr: false,
  loading: () => <ChatPopupSkeleton />,
});
function preloadChatPopup() {
  // Un fallo aquí no se muestra: si persiste, aparece al abrir (ChatPopupLoadError).
  loadChatPopup().catch(() => {});
}

// Isla mínima de la primera carga: el botón flotante con su tooltip (el tooltip de Radix ya lo carga el navbar).
export default function GlobalChatButton() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClosed = () => {
    setIsChatOpen(false);
    // El <dialog> devuelve el foco al botón; si el navegador no lo hizo (Safari no enfoca al hacer clic), aquí.
    if (!document.activeElement || document.activeElement === document.body) buttonRef.current?.focus();
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <TooltipProvider delayDuration={0}>
          {/* Con el chat abierto, el tooltip se fuerza cerrado para que no quede encima del diálogo. */}
          <Tooltip open={isTooltipOpen && !isChatOpen} onOpenChange={setIsTooltipOpen}>
            <TooltipTrigger asChild>
              <Button
                ref={buttonRef}
                size="icon"
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full size-11 shadow-lg"
                onClick={() => setIsChatOpen(true)}
                onPointerEnter={preloadChatPopup}
                onPointerDown={preloadChatPopup}
                onFocus={preloadChatPopup}
                aria-label="Abrir chat de agente virtual"
                aria-haspopup="dialog"
                aria-expanded={isChatOpen}
                aria-controls={isChatOpen ? CHAT_DIALOG_ID : undefined}
              >
                <Bot aria-hidden="true" className="h-7 w-7" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>Agente Virtual Lebi</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      {isChatOpen && <ChatBotPopup onClose={handleClosed} />}
    </>
  );
}
