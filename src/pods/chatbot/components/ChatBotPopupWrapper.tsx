"use client";
import React, { useEffect, useState } from "react"; 
import { Button } from "@/common/components/ui/button";
import { CardHeader, CardTitle } from "@/common/components/ui/card";
import { Bot as BotIcon, X as XIcon, ChevronsDownUp } from "lucide-react";
import ChatBotInternal from "./ChatBot";
import { useChatStore } from "../chatbot.store";
import { chatFlow } from "../chatbot.flow";
import { useMediaQuery } from "@/common/hooks/useMediaQuery";

interface ChatBotPopupWrapperProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ChatBotPopupWrapper({ isOpen, onOpenChange }: ChatBotPopupWrapperProps) {
  const currentStepId = useChatStore((state) => state.currentStepId);
  
  const [isCompactMode, setIsCompactMode] = useState(false); 
  const [hasNavigated, setHasNavigated] = useState(false);
  const isSmallScreen = useMediaQuery("(max-width: 639px)");

  useEffect(() => {
    const body = document.body;
    const originalOverflow = body.style.overflow;
    const originalPosition = body.style.position; 
    const originalWidth = body.style.width; 

    if (isOpen) {
      body.style.overflow = 'hidden';
      if (!isCompactMode || window.innerWidth >= 640 ) { 
        body.style.position = 'fixed';
        body.style.width = '100%';
      }
    } else {
      body.style.overflow = originalOverflow;
      body.style.position = originalPosition;
      body.style.width = originalWidth;
    }
    return () => {
      body.style.overflow = originalOverflow;
      body.style.position = originalPosition;
      body.style.width = originalWidth;
    };
  }, [isOpen, isCompactMode]);


  // Estado ajustado durante el render (sin efectos): al cerrar se reinicia el modo compacto y, cuando el
  // flujo del chat navega a otra página, en móvil se compacta el popup para dejar ver la página.
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setIsCompactMode(false);
      setHasNavigated(false);
    }
  }
  if (isOpen && chatFlow[currentStepId]?.navigateTo && !hasNavigated) {
    if (isSmallScreen) {
      setIsCompactMode(true);
    }
    setHasNavigated(true);
  }
  if (currentStepId === "start" && hasNavigated) {
    setIsCompactMode(false);
    setHasNavigated(false);
  }


  if (!isOpen) {
    return null;
  }

  const popupHeightClass = isCompactMode 
    ? "h-[60dvh] sm:h-[calc(100dvh-8rem)]" 
    : "h-dvh sm:h-[calc(100dvh-8rem)]";

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-xs z-999" 
        onClick={() => {
            onOpenChange(false);
        }}
        aria-hidden="true"
      ></div>

      <div
        className={`fixed inset-x-0 bottom-0 
                   w-full ${popupHeightClass}
                   bg-card shadow-2xl 
                   flex flex-col 
                   sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[400px] sm:max-h-[650px] sm:rounded-xl 
                   z-1000 overflow-hidden transition-all duration-300 ease-out`} 
      >
        <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-4 border-b bg-gray-100 dark:bg-gray-800 shrink-0">
          <CardTitle className="text-base sm:text-lg font-semibold flex items-center gap-2 text-gray-800 dark:text-gray-100">
            <BotIcon className="text-primary h-5 w-5" /> Agente Virtual Lebi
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
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Cerrar chat" className="h-8 w-8 sm:h-9 sm:w-9">
              <XIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600 dark:text-gray-300" />
            </Button>
          </div>
        </CardHeader>
        <ChatBotInternal /> 
      </div>
    </>
  );
}