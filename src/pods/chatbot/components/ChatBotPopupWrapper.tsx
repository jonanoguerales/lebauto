"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/common/components/ui/button";
import { CardHeader } from "@/common/components/ui/card";
import { cn } from "@/common/helpers/cn";
import { Bot as BotIcon, X as XIcon, ChevronsDownUp } from "lucide-react";
import ChatBotInternal from "./ChatBot";
import { useChatStore } from "../chatbot.store";
import { chatFlow } from "../chatbot.flow";
import { CHAT_QUESTION_ID, focusChatStep, isBackdropClick } from "../chatbot.dialog";
import { useMediaQuery } from "@/common/hooks/useMediaQuery";
import {
  CHAT_DIALOG_ID,
  CHAT_POPUP_FRAME,
  CHAT_POPUP_HEADER,
  CHAT_POPUP_TITLE,
  CHAT_TITLE_ID,
  chatPopupHeightClass,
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
  const isChatInitialized = useChatStore((state) => state.isChatInitialized);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOnBackdropRef = useRef(false);

  const [isCompactMode, setIsCompactMode] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const isSmallScreen = useMediaQuery("(max-width: 639px)");

  // Se abre con el saludo (o la conversación anterior) ya pintado, antes de que el navegador pinte: así el foco va
  // al control principal del paso y no a la cabecera, y la región viva no anuncia lo que ya estaba.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open || !isChatInitialized) return;
    dialog.showModal();
    focusChatStep(dialog);
  }, [isChatInitialized]);

  // Estado ajustado durante el render (sin efectos): cuando el flujo del chat navega a otra página, en móvil se
  // compacta el popup para dejar ver la página, y en todos los tamaños el fondo deja de desenfocarla. Al cerrar, el popup se desmonta y el modo compacto se reinicia.
  const showPageBehind = () => {
    if (isSmallScreen) setIsCompactMode(true);
    setHasNavigated(true);
  };
  if (chatFlow[currentStepId]?.navigateTo && !hasNavigated) showPageBehind();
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
      aria-describedby={CHAT_QUESTION_ID}
      closedby="any"
      className={`${CHAT_POPUP_FRAME} ${chatPopupHeightClass(isCompactMode)} open:flex backdrop:overflow-hidden backdrop:overscroll-contain ${hasNavigated ? "backdrop:bg-black/10" : "backdrop:bg-black/30 backdrop:backdrop-blur-xs"}`}
      onClose={onClose}
      onKeyDown={(event) => {
        // Las capas de Radix de la página (p. ej. un tooltip que se está cerrando) cancelan Escape en `document`
        // aunque la página esté inerte, y el diálogo no se cerraría. En ese caso se cierra aquí.
        if (event.key === "Escape" && event.nativeEvent.defaultPrevented) close();
      }}
      onPointerDown={(event) => {
        pressedOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // Alternativa a `closedby` donde no existe (Safari).
        if ("closedBy" in HTMLDialogElement.prototype) return;
        const pressedOnBackdrop = pressedOnBackdropRef.current;
        pressedOnBackdropRef.current = false; // un clic posterior con el teclado no trae pulsación
        if (isBackdropClick(pressedOnBackdrop, event, event.currentTarget.getBoundingClientRect())) close();
      }}
    >
      <CardHeader className={CHAT_POPUP_HEADER}>
        {/* h1: el modal deja inerte la página, así que es el primer encabezado de su ámbito (guía `dialog`). */}
        <h1 id={CHAT_TITLE_ID} className={CHAT_POPUP_TITLE}>
          <BotIcon aria-hidden="true" className="text-primary h-5 w-5" /> Agente Virtual Lebi
        </h1>
        <div className="flex items-center gap-1">
          {/* Un solo botón que cambia de nombre: al compactar o expandir conserva el foco. */}
          {isSmallScreen && (isCompactMode || hasNavigated) && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCompactMode(!isCompactMode)}
              aria-label={isCompactMode ? "Expandir chat" : "Minimizar chat"}
              className="focus-visible:ring-foreground"
            >
              <ChevronsDownUp aria-hidden="true" className={cn("h-4 w-4 text-gray-600 dark:text-gray-300", isCompactMode && "rotate-180")} />
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={close} aria-label="Cerrar chat" className="focus-visible:ring-foreground">
            <XIcon aria-hidden="true" className="h-4 w-4 text-gray-600 dark:text-gray-300" />
          </Button>
        </div>
      </CardHeader>
      <ChatBotInternal onLinkOpen={showPageBehind} />
    </dialog>
  );
}
