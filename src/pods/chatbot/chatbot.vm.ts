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
  message: string | ((userData: Readonly<UserData>) => string);
  isUserInput?: boolean;
  inputType?: 'text' | 'email' | 'tel' | 'number'; 
  inputPlaceholder?: string;
  validation?: (input: string, userData: UserData) => string | null;
  action?: (input: string, userData: UserData) => Promise<Partial<UserData>> | Partial<UserData>;
  options?: ChatButtonOption[] | ((userData: Readonly<UserData>) => ChatButtonOption[]);
  nextStepIdAfterInput?: string; 
  endFlow?: boolean;
  /** Página que se abre detrás del chat al llegar al paso. */
  navigateTo?: Route | ((userData: Readonly<UserData>) => Route);
}

export interface ChatMessageInStore {
  id: string;
  sender: "user" | "bot";
  text: string;
  buttons?: ChatButtonOption[];
  isTyping?: boolean;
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
  errorMessage: string | null;
  /** Respuesta que no se pudo enviar. `null` si no hay fallo. */
  failedAnswer: FailedAnswer | null;
  isChatInitialized: boolean;
  addMessageToStore: (sender: "user" | "bot", text: string, buttons?: ChatButtonOption[]) => void;
  setCurrentStepIdInStore: (stepId: string) => void;
  setUserDataInStore: (data: Partial<UserData> | ((prev: UserData) => Partial<UserData>)) => void;
  pushHistoryInStore: (entry: ChatHistoryEntry) => void;
  clearHistoryInStore: () => void;
  /** Deja la conversación como estaba en la pregunta anterior y la devuelve. */
  goBackInStore: () => ChatHistoryEntry | undefined;
  setErrorMessageInStore: (message: string | null) => void;
  restoreFailedAnswerInStore: (messages: ChatMessageInStore[], failed: FailedAnswer) => void;
  clearFailedAnswerInStore: () => void;
  resetChatInStore: () => void;
  clearButtonsFromBotMessagesInStore: () => void;
  setMessagesDirectlyInStore: (messagesUpdater: ChatMessageInStore[] | ((prevMessages: ChatMessageInStore[]) => ChatMessageInStore[])) => void;
  setIsChatInitializedInStore: (isInitialized: boolean) => void;
}