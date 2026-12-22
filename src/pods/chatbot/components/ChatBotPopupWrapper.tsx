"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/common/components/ui/button";
import { CardHeader, CardTitle } from "@/common/components/ui/card";
import { Bot as BotIcon, X as XIcon, ChevronsDownUp } from "lucide-react";
import ChatBotInternal from "./ChatBot";
import { useChatStore } from "../chatbot.store";
import { chatFlow } from "../chatbot.flow";
import { useMediaQuery } from "@/common/hooks/useMediaQuery";
import {
  CHAT_DIALOG_ID,
  CHAT_POPUP_FRAME,
  CHAT_POPUP_HEADER,
  CHAT_POPUP_TITLE,
  CHAT_TITLE_ID,
  chatPopupHeightClass,
  isBackdropClick,
} from "../chatbot.popup";

interface ChatBotPopupWrapperProps {
  /** Se llama cuando el diálogo ya se ha cerrado (botón, Escape, gesto atrás o clic en el fondo). */
  onClose: () => void;
}

// Popup del chat (chunk diferido, T-20c): solo se monta mientras está abierto. Es un <dialog> modal: la página
// queda inerte, Escape y el gesto atrás lo cierran, el foco entra al abrir y el navegador lo devuelve al botón.
// El scroll de la página no se bloquea tocando <body>: `overscroll-contain` en el dialog y en `::backdrop`.
export default function ChatBotPopupWrapper({ onClose }: ChatBotPopupWrapperProps) {
  const currentStepId = useChatStore((state) => state.currentStepId);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressTargetRef = useRef<EventTarget | null>(null);

  const [isCompactMode, setIsCompactMode] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const isSmallScreen = useMediaQuery("(max-width: 639px)");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Estado ajustado durante el render (sin efectos): cuando el flujo del chat navega a otra página, en móvil se
  // compacta el popup para dejar ver la página. Al cerrar, el popup se desmonta y el modo compacto se reinicia.
  if (chatFlow[currentStepId]?.navigateTo && !hasNavigated) {
    if (isSmallScreen) {
      setIsCompactMode(true);
    }
    setHasNavigated(true);
  }
  if (currentStepId === "start" && hasNavigated) {
    setIsCompactMode(false);
    setHasNavigated(false);
  }

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      id={CHAT_DIALOG_ID}
      aria-labelledby={CHAT_TITLE_ID}
      className={`${CHAT_POPUP_FRAME} ${chatPopupHeightClass(isCompactMode)} open:flex backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/30 backdrop:backdrop-blur-xs`}
      onClose={onClose}
      onKeyDown={(event) => {
        // Las capas de Radix de la página (p. ej. un tooltip que se está cerrando) cancelan Escape en `document`
        // aunque la página esté inerte, y el diálogo no se cerraría. En ese caso se cierra aquí.
        if (event.key === "Escape" && event.nativeEvent.defaultPrevented) close();
      }}
      onPointerDown={(event) => {
        pressTargetRef.current = event.target;
      }}
      onClick={(event) => {
        if (isBackdropClick(pressTargetRef.current, event.target, event.currentTarget)) close();
      }}
    >
      <CardHeader className={CHAT_POPUP_HEADER}>
        <CardTitle id={CHAT_TITLE_ID} className={CHAT_POPUP_TITLE}>
          <BotIcon aria-hidden="true" className="text-primary h-5 w-5" /> Agente Virtual Lebi
        </CardTitle>
        <div className="flex items-center gap-1">
          {isCompactMode && isSmallScreen && (
            <Button variant="ghost" size="icon" onClick={() => setIsCompactMode(false)} aria-label="Expandir chat" className="h-8 w-8 sm:h-9 sm:w-9">
              <ChevronsDownUp className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600 dark:text-gray-300 rotate-180" />
            </Button>
          )}
          {!isCompactMode && hasNavigated && isSmallScreen && (
            <Button variant="ghost" size="icon" onClick={() => setIsCompactMode(true)} aria-label="Minimizar chat" className="h-8 w-8 sm:h-9 sm:w-9">
              <ChevronsDownUp className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600 dark:text-gray-300" />
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={close} aria-label="Cerrar chat" className="h-8 w-8 sm:h-9 sm:w-9">
            <XIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600 dark:text-gray-300" />
          </Button>
        </div>
      </CardHeader>
      <ChatBotInternal />
    </dialog>
  );
}
