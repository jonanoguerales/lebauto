"use client";
import type { Route } from "next";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { askAssistant, stopAssistant } from "../chatbot.assistant.conversation";
import { chatFlow } from "../chatbot.flow";
import { focusChatStep, holdChatFocus, isFollowing, isInChatField, scrollToLatest } from "../chatbot.dialog";
import { rejectedFieldMessage } from "../chatbot.field";
import { quoteUserData } from "../chatbot.markup";
import { openChatPage, watchPage } from "../chatbot.navigation";
import { leadFailureMessage } from "../chatbot.lead";
import { useChatStore } from "../chatbot.store";
import type { ChatButtonOption, ChatStep, UserData } from "../chatbot.vm";
import { ChatAnswerBar } from "./ChatAnswerBar";
import { ChatMessages, type ChatMessageWithLoading } from "./ChatMessages";

const stepText = ({ message }: ChatStep, data: UserData) => (typeof message === "function" ? message(quoteUserData(data)) : message);
const stepOptions = ({ options }: ChatStep, data: UserData) => (typeof options === "function" ? options(data) : options);

interface ChatBotInternalProps {
  /** Se ha pulsado un enlace de una respuesta: la página se abre detrás del chat. */
  onLinkOpen: () => void;
}

export default function ChatBotInternal({ onLinkOpen }: ChatBotInternalProps) {
  const router = useRouter();

  // `isPending` y no `useTransition`: React agrupa las transiciones asíncronas, y ni la página que abre el chat ni un enlace
  // pulsado tras cerrarlo se verían hasta acabar la petición.
  const {
    messages, currentStepId, userData, history, draft, isPending, assistantRequest, errorMessage, errorCount, failureMessage,
    isChatInitialized,
    addMessageToStore, setCurrentStepIdInStore, setUserDataInStore,
    pushHistoryInStore, clearHistoryInStore, goBackInStore, setErrorMessageInStore,
    setMessagesDirectlyInStore, setIsChatInitializedInStore, clearButtonsFromBotMessagesInStore,
    setDraftInStore, beginAnswerInStore, endAnswerInStore, restoreFailedAnswerInStore,
  } = useChatStore();

  const isAnswering = assistantRequest !== null;

  const logRef = useRef<HTMLDivElement>(null);
  // La conversación baja sola con la respuesta de la IA, salvo que la persona haya subido a leer.
  const followingRef = useRef(true);
  // Respuesta pendiente de llevar el foco al paso siguiente: desde el campo o con un botón. Al reabrir el chat puede seguir en curso.
  const answeredRef = useRef<"typed" | "pressed" | "held" | null>(isPending ? "pressed" : null);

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
    addMessageToStore("bot", stepText(step, currentData), stepOptions(step, currentData));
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
    const active = document.activeElement;
    // Mientras responde la IA el foco espera en la conversación («held»). Si la persona se va a otro control, ya no se le mueve.
    const isElsewhere = dialog.contains(active) && active !== log;
    if (isAnswering) {
      if (isElsewhere) answeredRef.current = null;
      else if (active !== log) {
        holdChatFocus(dialog);
        answeredRef.current = "held";
      } else if (answeredRef.current) answeredRef.current = "held";
    } else if (isPending) {
      if ((messages.at(-1) as ChatMessageWithLoading | undefined)?.isLoadingAction) holdChatFocus(dialog);
    } else if (answeredRef.current === "held" && isElsewhere) {
      answeredRef.current = null;
    } else if (answeredRef.current || !dialog.contains(active)) {
      focusChatStep(dialog, answeredRef.current === "typed");
      answeredRef.current = null;
    }
    const isAnswer = messages.at(-1)?.question !== undefined;
    if (!isAnswer) scrollToLatest(log);
    else if (followingRef.current) scrollToLatest(log, "instant");
  }, [messages, currentStepId, isPending, isAnswering]);

  // Al abrir, compactar o expandir cambia el alto del chat: se mantiene a la vista el último mensaje.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const observer = new ResizeObserver(() => followingRef.current && scrollToLatest(log, "instant"));
    observer.observe(log);
    let lastTop = log.scrollTop;
    const onScroll = () => {
      followingRef.current = isFollowing(followingRef.current, log, lastTop);
      lastTop = log.scrollTop;
    };
    log.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      log.removeEventListener("scroll", onScroll);
    };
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
    followingRef.current = true;

    const isRetry = currentStep.asksAssistant && !isButtonClick && messages.at(-1)?.isFailure;
    if (isRetry) setMessagesDirectlyInStore((prev) => prev.slice(0, -1));
    const { messages: messagesBefore, userData: userDataBefore } = useChatStore.getState();
    clearButtonsFromBotMessagesInStore();
    
    const responseTextForChat = isButtonClick 
        ? stepOptions(currentStep, userData)?.find(opt => opt.value === value || opt.label === value)?.label || value
        : value || "(Omitido)";
    
    addMessageToStore("user", responseTextForChat);

    // Ejecuta la acción del paso contestado, pasa al siguiente y devuelve la página que abre. Lanza si una Server Action no responde.
    const advance = async () => {
        let nextStepIdToGo: string | undefined;
        const userDataSnapshot = { ...useChatStore.getState().userData };
        let newDataFromCurrentStep: Partial<UserData> = {};

        if (isButtonClick) {
            const selectedOption = stepOptions(currentStep, userDataSnapshot)?.find(opt => opt.value === value || opt.label === value);
            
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
                const next = currentStep.nextStepIdAfterInput;
                nextStepIdToGo = typeof next === "function" ? next({ ...userDataSnapshot, ...newDataFromCurrentStep }) : next;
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

                const finalData = { ...fullyUpdatedUserData, ...finalDataUpdate };
                upsertMessage({ id: loadingMessageId, sender: 'bot', text: stepText(nextStep, finalData), buttons: stepOptions(nextStep, finalData), isLoadingAction: false });

                setCurrentStepIdInStore(nextStepIdToGo);
                clearHistoryInStore(); // ya está enviado: volver atrás no lo cambiaría
            } else if (nextStep?.asksAssistant) {
                // Al reintentar no hay pregunta nueva a la que volver.
                if (!isRetry) pushHistoryInStore({ stepId: currentStepId, userData: userDataBefore, messages: messagesBefore });
                setCurrentStepIdInStore(nextStepIdToGo);
                // Sin esperarla: la respuesta tiene su propio estado (`assistantRequest`), que se puede descartar.
                void askAssistant({
                  question: fullyUpdatedUserData.userQuestion ?? "",
                  buttons: stepOptions(nextStep, fullyUpdatedUserData),
                  retryHint: stepText(nextStep, fullyUpdatedUserData),
                });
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
    if (isPending || isAnswering || !currentStep?.isUserInput) return;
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
    followingRef.current = true;
    const href = stepPage(chatFlow[previous.stepId], previous.userData);
    if (href) openStepPage(href);
  };

  const handleStop = () => {
    answeredRef.current = "pressed";
    stopAssistant();
  };

  const currentStepDef = chatFlow[currentStepId];
  const canGoBack = history.length > 0;

  const isSubmitDisabled = isPending || isAnswering || (currentStepDef?.isUserInput && !draft.trim() && !!currentStepDef.validation && currentStepDef.validation("", userData) !== null);

  return (
    <>
      <ChatMessages ref={logRef} messages={messages} disabled={isPending || isAnswering} onOptionClick={handleOptionClick} onLinkOpen={onLinkOpen} />
      <ChatAnswerBar
        step={currentStepDef}
        value={draft}
        error={errorMessage ?? failureMessage}
        errorCount={errorCount}
        isInvalid={errorMessage !== null}
        isPending={isPending}
        onStop={isAnswering ? handleStop : undefined}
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
