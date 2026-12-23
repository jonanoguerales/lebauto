"use client";
import type { Route } from "next";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { chatFlow } from "../chatbot.flow";
import { focusChatStep, holdChatFocus, isInChatField, scrollToLatest } from "../chatbot.dialog";
import { rejectedFieldMessage } from "../chatbot.field";
import { quoteUserData } from "../chatbot.markup";
import { openChatPage, watchPage } from "../chatbot.navigation";
import { leadFailureMessage } from "../chatbot.lead";
import { useChatStore } from "../chatbot.store";
import type { ChatButtonOption, ChatStep, UserData } from "../chatbot.vm";
import { ChatAnswerBar } from "./ChatAnswerBar";
import { ChatMessages, type ChatMessageWithLoading } from "./ChatMessages";

export default function ChatBotInternal() {
  const router = useRouter();

  // `isPending` y no `useTransition`: React agrupa las transiciones asíncronas, y ni la página que abre el chat ni un enlace
  // pulsado tras cerrarlo se verían hasta acabar la petición.
  const {
    messages, currentStepId, userData, history, draft, isPending, errorMessage, errorCount, failureMessage, isChatInitialized,
    addMessageToStore, setCurrentStepIdInStore, setUserDataInStore,
    pushHistoryInStore, clearHistoryInStore, goBackInStore, setErrorMessageInStore,
    setMessagesDirectlyInStore, setIsChatInitializedInStore, clearButtonsFromBotMessagesInStore,
    setDraftInStore, beginAnswerInStore, endAnswerInStore, restoreFailedAnswerInStore,
  } = useChatStore();

  const logRef = useRef<HTMLDivElement>(null);
  // Respuesta pendiente de llevar el foco al paso siguiente: desde el campo o con un botón. Al reabrir el chat puede seguir en curso.
  const answeredRef = useRef<"typed" | "pressed" | null>(isPending ? "pressed" : null);

  const upsertMessage = (message: ChatMessageWithLoading) => {
    setMessagesDirectlyInStore(prev => {
        const existingIndex = prev.findIndex(m => m.id === message.id);
        if (existingIndex > -1) {
            const newMessages = [...prev];
            newMessages[existingIndex] = message;
            return newMessages;
        }
        return [...prev, message];
    });
  };

  const processStep = useCallback((stepId: string, currentData: UserData) => {
    const step = chatFlow[stepId];
    if (!step) {
      console.error(`Error: No se encontró el paso con ID "${stepId}"`);
      addMessageToStore("bot", "Lo siento, ha ocurrido un error interno.");
      setCurrentStepIdInStore("start");
      return;
    }
    const botMessageText = typeof step.message === "function" ? step.message(quoteUserData(currentData)) : step.message;
    const stepOptions = typeof step.options === 'function' ? step.options(currentData) : step.options;
    
    addMessageToStore("bot", botMessageText, stepOptions);
  }, [addMessageToStore, setCurrentStepIdInStore]);

  useLayoutEffect(() => {
    if (!isChatInitialized) {
      processStep("start", {});
      setIsChatInitializedInStore(true);
    }
  }, [isChatInitialized, setIsChatInitializedInStore, processStep]);

  // Tras cada cambio de la conversación, con el DOM ya actualizado: el foco pasa al paso nuevo y se baja al último
  // mensaje. Con el diálogo aún cerrado no hace nada: el foco inicial lo pone el popup al abrirlo.
  useLayoutEffect(() => {
    const log = logRef.current;
    const dialog = log?.closest("dialog");
    if (!log || !dialog?.open) return;
    if (isPending) {
      if ((messages.at(-1) as ChatMessageWithLoading | undefined)?.isLoadingAction) holdChatFocus(dialog);
    } else if (answeredRef.current || !dialog.contains(document.activeElement)) {
      focusChatStep(dialog, answeredRef.current === "typed");
      answeredRef.current = null;
    }
    scrollToLatest(log);
  }, [messages, currentStepId, isPending]);

  // Al abrir, compactar o expandir cambia el alto del chat: se mantiene a la vista el último mensaje.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const observer = new ResizeObserver(() => scrollToLatest(log, "instant"));
    observer.observe(log);
    return () => observer.disconnect();
  }, []);

  const stepPage = ({ navigateTo }: ChatStep, data: UserData) =>
    typeof navigateTo === "function" ? navigateTo(data) : navigateTo;

  // Abre la página del paso detrás del chat. Si no procede porque la persona ya está en otra, la deja a un botón.
  const openStepPage = (href: Route, hasLeft = false) => {
    if (!hasLeft) return openChatPage(router, href);
    const link: ChatButtonOption = { label: "Ver en el catálogo", nextStepId: useChatStore.getState().currentStepId, href };
    setMessagesDirectlyInStore((prev) =>
      prev.map((message, index) =>
        index === prev.length - 1 ? { ...message, buttons: [link, ...(message.buttons ?? [])] } : message,
      ),
    );
  };

  const handleUserResponse = (value: string, isButtonClick = false) => {
    const currentStep = chatFlow[currentStepId];
    if (!currentStep) return;

    if (!isButtonClick && currentStep.isUserInput && currentStep.validation) {
        const error = currentStep.validation(value, userData);
        if (error) {
            setErrorMessageInStore(error);
            return;
        }
    }
    if (!beginAnswerInStore()) return;
    answeredRef.current = isInChatField() ? "typed" : "pressed";

    const { messages: messagesBefore, userData: userDataBefore } = useChatStore.getState();
    clearButtonsFromBotMessagesInStore();
    
    const responseTextForChat = isButtonClick 
        ? (typeof currentStep.options === 'function' 
            ? currentStep.options(userData) 
            : currentStep.options)?.find(opt => opt.value === value || opt.label === value)?.label || value
        : value || "(Omitido)";
    
    addMessageToStore("user", responseTextForChat);

    // Ejecuta la acción del paso contestado, pasa al siguiente y devuelve la página que abre. Lanza si una Server Action no responde.
    const advance = async () => {
        let nextStepIdToGo: string | undefined;
        const userDataSnapshot = { ...useChatStore.getState().userData };
        let newDataFromCurrentStep: Partial<UserData> = {};

        if (isButtonClick) {
            const stepOptions = typeof currentStep.options === 'function' ? currentStep.options(userDataSnapshot) : currentStep.options;
            const selectedOption = stepOptions?.find(opt => opt.value === value || opt.label === value);
            
            if (selectedOption) {
                nextStepIdToGo = selectedOption.nextStepId;
                if (currentStep.action && !currentStep.isUserInput) {
                    newDataFromCurrentStep = await currentStep.action(selectedOption.value || selectedOption.label, userDataSnapshot);
                }
            }
        } else {
            if (currentStep.isUserInput) {
                if (currentStep.action) {
                    newDataFromCurrentStep = await currentStep.action(value, userDataSnapshot);
                }
                nextStepIdToGo = currentStep.nextStepIdAfterInput;
            }
        }
        
        setUserDataInStore(newDataFromCurrentStep);
        const fullyUpdatedUserData = { ...userDataSnapshot, ...newDataFromCurrentStep };

        if (nextStepIdToGo) {
            const nextStep = chatFlow[nextStepIdToGo];
            
            if (nextStep && nextStep.action && nextStep.endFlow) {
                const loadingMessageId = crypto.randomUUID();
                upsertMessage({ id: loadingMessageId, sender: 'bot', text: 'Procesando tu solicitud...', isLoadingAction: true });
                
                const finalDataUpdate = await nextStep.action("", fullyUpdatedUserData); 
                setUserDataInStore(finalDataUpdate);

                const finalMessageText = typeof nextStep.message === 'function' ? nextStep.message(quoteUserData({...fullyUpdatedUserData, ...finalDataUpdate})) : nextStep.message;
                const finalOptions = typeof nextStep.options === 'function' ? nextStep.options({...fullyUpdatedUserData, ...finalDataUpdate}) : nextStep.options;
                upsertMessage({ id: loadingMessageId, sender: 'bot', text: finalMessageText, buttons: finalOptions, isLoadingAction: false });

                setCurrentStepIdInStore(nextStepIdToGo);
                clearHistoryInStore(); // ya está enviado: volver atrás no lo cambiaría
            } else {
                pushHistoryInStore({ stepId: currentStepId, userData: userDataBefore, messages: messagesBefore });
                setCurrentStepIdInStore(nextStepIdToGo);
                processStep(nextStepIdToGo, fullyUpdatedUserData);
                return stepPage(nextStep, fullyUpdatedUserData);
            }
        }
    };

    const answer = async () => {
      const page = watchPage();
      try {
        const href = await advance();
        // También si se ha cerrado el chat mientras tanto.
        if (href) openStepPage(href, page.hasLeft());
      } catch (error) {
        // Red cortada, fallo del servidor o lead no enviado: se vuelve a la pregunta para reintentar.
        restoreFailedAnswerInStore(messagesBefore, { text: isButtonClick ? "" : value, message: leadFailureMessage(error) });
      } finally {
        page.stop();
        endAnswerInStore();
      }
    };
    void answer();
  };

  const handleSubmitInput = () => {
    const currentStep = chatFlow[currentStepId];
    if (isPending || !currentStep?.isUserInput) return;
    const value = draft.trim();
    if (value || (!currentStep.validation || currentStep.validation("", userData) === null)) {
      handleUserResponse(value, false);
    } else if (currentStep.validation) {
      setErrorMessageInStore(currentStep.validation(value, userData));
    }
  };

  const handleOptionClick = (option: ChatButtonOption) => {
    if (option.href) return openStepPage(option.href);
    handleUserResponse(option.value || option.label, true);
  };
  
  const handleGoBack = () => {
    const previous = goBackInStore();
    if (!previous) return;
    answeredRef.current = "pressed";
    const href = stepPage(chatFlow[previous.stepId], previous.userData);
    if (href) openStepPage(href);
  };

  const currentStepDef = chatFlow[currentStepId];
  const canGoBack = history.length > 0;

  const isSubmitDisabled = isPending || (currentStepDef?.isUserInput && !draft.trim() && !!currentStepDef.validation && currentStepDef.validation("", userData) !== null);

  return (
    <>
      <ChatMessages ref={logRef} messages={messages} disabled={isPending} onOptionClick={handleOptionClick} />
      <ChatAnswerBar
        step={currentStepDef}
        value={draft}
        error={errorMessage ?? failureMessage}
        errorCount={errorCount}
        isInvalid={errorMessage !== null}
        isPending={isPending}
        isSubmitDisabled={!!isSubmitDisabled}
        canGoBack={canGoBack}
        onChange={setDraftInStore}
        onInvalid={(value) =>
          setErrorMessageInStore(currentStepDef?.validation?.(value.trim(), userData) ?? rejectedFieldMessage(currentStepDef?.inputType))
        }
        onSubmit={handleSubmitInput}
        onGoBack={handleGoBack}
      />
    </>
  );
}
