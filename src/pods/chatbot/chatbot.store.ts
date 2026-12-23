import { create } from 'zustand';
import type { ChatState } from './chatbot.vm';

const initialChatStoreState: Omit<ChatState, 
  'addMessageToStore' | 
  'setCurrentStepIdInStore' | 
  'setUserDataInStore' | 
  'pushHistoryInStore' |
  'clearHistoryInStore' |
  'goBackInStore' |
  'setErrorMessageInStore' |
  'setDraftInStore' |
  'beginAnswerInStore' |
  'endAnswerInStore' |
  'restoreFailedAnswerInStore' |
  'resetChatInStore' |
  'clearButtonsFromBotMessagesInStore' |
  'setMessagesDirectlyInStore' |
  'setIsChatInitializedInStore'
> = {
  messages: [],
  currentStepId: 'start',
  userData: {},
  history: [],
  draft: '',
  isPending: false,
  assistantRequest: null,
  errorMessage: null,
  errorCount: 0,
  failureMessage: null,
  isChatInitialized: false,
};

export const useChatStore = create<ChatState>((set, get) => ({
  ...initialChatStoreState,

  addMessageToStore: (sender, text, buttons) => set(state => {
    const id = crypto.randomUUID();
    let prevMessagesCleaned = state.messages;
    if (sender === 'bot' && buttons && buttons.length > 0) {
        prevMessagesCleaned = state.messages.map(msg => 
            (msg.sender === 'bot' && msg.buttons) ? { ...msg, buttons: undefined } : msg
        );
    }
    return { messages: [...prevMessagesCleaned, { id, sender, text, buttons, isTyping: false }] };
  }),

  setCurrentStepIdInStore: (stepId) => set({ currentStepId: stepId }),

  setUserDataInStore: (data) => set(state => ({
    userData: typeof data === 'function' ? { ...state.userData, ...data(state.userData) } : { ...state.userData, ...data }
  })),

  pushHistoryInStore: (entry) => set(state => ({ history: [...state.history, entry] })),
  clearHistoryInStore: () => set({ history: [] }),
  goBackInStore: () => {
    const { history, isPending, assistantRequest } = get();
    // La respuesta en curso continúa esta conversación al llegar: volver ahora la descolocaría.
    const previous = isPending ? undefined : history.at(-1);
    if (previous) {
      assistantRequest?.abort();
      set({
        assistantRequest: null,
        messages: previous.messages,
        userData: previous.userData,
        currentStepId: previous.stepId,
        history: history.slice(0, -1),
        draft: '', // era para la pregunta que se deja
        errorMessage: null,
        failureMessage: null,
      });
    }
    return previous;
  },

  setErrorMessageInStore: (message) => set(state => ({ errorMessage: message, errorCount: state.errorCount + 1 })),
  setDraftInStore: (draft) => set({ draft, errorMessage: null, failureMessage: null }),
  beginAnswerInStore: () => {
    if (get().isPending || get().assistantRequest) return false;
    set({ isPending: true, draft: '', errorMessage: null, failureMessage: null });
    return true;
  },
  endAnswerInStore: () => set({ isPending: false }),
  setIsChatInitializedInStore: (isInitialized) => set({ isChatInitialized: isInitialized }),
  clearButtonsFromBotMessagesInStore: () => set(state => ({
    messages: state.messages.map(msg => 
        (msg.sender === 'bot' && msg.buttons) ? { ...msg, buttons: undefined } : msg
    )
  })),
  setMessagesDirectlyInStore: (messagesUpdater) => set(state => ({
    messages: typeof messagesUpdater === 'function' ? messagesUpdater(state.messages) : messagesUpdater
  })),
  // Deja la conversación como antes de contestar: misma pregunta, mismas opciones y lo escrito en el campo.
  restoreFailedAnswerInStore: (messages, { text, message }) => set({ messages, draft: text, failureMessage: message }),
  resetChatInStore: () => {
    get().assistantRequest?.abort();
    set(initialChatStoreState);
    set({ isChatInitialized: false });
  },
}));