import type { Route } from "next";
import type { CatalogSearch } from "@/common/helpers/catalog-search";

export interface UserData {
  name?: string;
  email?: string;
  phone?: string;
  faqAnswer?: string | null;
  userQuestion?: string;
  /** Modelo eléctrico por el que se ha preguntado. */
  searchQuery?: string;
  /** Si lo último escrito tenía algo que se pueda filtrar. */
  searchUnderstood?: boolean;
  catalogSearch?: CatalogSearch;
  brand?: string;
  model?: string;
  year?: string;
  kilometers?: string;
  fuel?: string;
  comments?: string;
  formSubmitted?: boolean;
}

export interface ChatButtonOption {
  label: string;
  nextStepId: string; 
  value?: string; 
  /** Abre esta página sin cambiar de paso. */
  href?: Route;
}

export interface ChatStep {
  id: string;
  /** Admite el formato de `chatbot.markup.ts`. Los datos de `userData` llegan escapados, para citarlos tal cual. */
  message: string | ((userData: Readonly<UserData>) => string);
  isUserInput?: boolean;
  inputType?: 'text' | 'email' | 'tel' | 'number'; 
  inputPlaceholder?: string;
  validation?: (input: string, userData: UserData) => string | null;
  action?: (input: string, userData: UserData) => Promise<Partial<UserData>> | Partial<UserData>;
  options?: ChatButtonOption[] | ((userData: Readonly<UserData>) => ChatButtonOption[]);
  nextStepIdAfterInput?: string | ((userData: Readonly<UserData>) => string);
  /** Contesta la IA a `userQuestion`. `message` se usa solo si no hay respuesta. */
  asksAssistant?: boolean;
  endFlow?: boolean;
  /** Página que se abre detrás del chat al llegar al paso. */
  navigateTo?: Route | ((userData: Readonly<UserData>) => Route);
}

export interface ChatMessageInStore {
  id: string;
  sender: "user" | "bot";
  /** De Lebi, con formato (`chatbot.markup.ts`); del usuario, tal cual lo escribió. */
  text: string;
  buttons?: ChatButtonOption[];
  /** El texto aún está llegando: puede acabar con una marca de formato a medias. */
  isTyping?: boolean;
  /** Respuesta de la IA a esta pregunta. */
  question?: string;
  /** Aviso bajo el texto: la respuesta no está entera. */
  notice?: string;
  /** La IA no ha respondido: al reintentar, este mensaje desaparece. */
  isFailure?: boolean;
}

export interface FailedAnswer {
  /** Lo escrito, que vuelve al campo (vacío si fue un botón). */
  text: string;
  /** Aviso que se muestra. */
  message: string;
}

/** Pregunta ya contestada, tal como estaba antes de contestarla. */
export interface ChatHistoryEntry {
  stepId: string;
  userData: UserData;
  messages: ChatMessageInStore[];
}

export interface ChatState {
  messages: ChatMessageInStore[];
  currentStepId: string;
  userData: UserData;
  /** Preguntas a las que se puede volver con «Atrás», de la primera a la última. */
  history: ChatHistoryEntry[];
  /** Lo escrito y sin enviar. Solo en memoria: puede llevar datos personales. */
  draft: string;
  /** Hay una respuesta en curso. Está aquí, y no en el componente, para que siga al cerrar y reabrir el chat. */
  isPending: boolean;
  /** Respuesta de la IA que está llegando. Se cancela con «Detener», «Atrás» o al reiniciar. */
  assistantRequest: AbortController | null;
  /** Error del valor escrito. */
  errorMessage: string | null;
  /** Cambia con cada error, para volver a anunciarlo aunque el texto sea el mismo. */
  errorCount: number;
  /** Aviso de que la última respuesta no se pudo enviar. */
  failureMessage: string | null;
  isChatInitialized: boolean;
  addMessageToStore: (sender: "user" | "bot", text: string, buttons?: ChatButtonOption[]) => void;
  setCurrentStepIdInStore: (stepId: string) => void;
  setUserDataInStore: (data: Partial<UserData> | ((prev: UserData) => Partial<UserData>)) => void;
  pushHistoryInStore: (entry: ChatHistoryEntry) => void;
  clearHistoryInStore: () => void;
  /** Deja la conversación como estaba en la pregunta anterior y la devuelve. Descarta la respuesta de la IA; con otra en curso no hace nada. */
  goBackInStore: () => ChatHistoryEntry | undefined;
  setErrorMessageInStore: (message: string | null) => void;
  /** Guarda lo escrito y quita los avisos. */
  setDraftInStore: (draft: string) => void;
  /** Empieza a procesar una respuesta y vacía el campo. `false`, sin cambiar nada, si ya hay otra en curso. */
  beginAnswerInStore: () => boolean;
  endAnswerInStore: () => void;
  restoreFailedAnswerInStore: (messages: ChatMessageInStore[], failed: FailedAnswer) => void;
  resetChatInStore: () => void;
  clearButtonsFromBotMessagesInStore: () => void;
  setMessagesDirectlyInStore: (messagesUpdater: ChatMessageInStore[] | ((prevMessages: ChatMessageInStore[]) => ChatMessageInStore[])) => void;
  setIsChatInitializedInStore: (isInitialized: boolean) => void;
}