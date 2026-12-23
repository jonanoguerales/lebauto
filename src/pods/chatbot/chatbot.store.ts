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
  'restoreFailedAnswerInStore' |
  'clearFailedAnswerInStore' |
  'resetChatInStore' |
  'clearButtonsFromBotMessagesInStore' |
  'setMessagesDirectlyInStore' |
  'setIsChatInitializedInStore'
> = {
  messages: [],
  currentStepId: 'start',
  userData: {},
  history: [],
  errorMessage: null,
  failedAnswer: null,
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
    const { history } = get();
    const previous = history.at(-1);
    if (previous) {
      set({
        messages: previous.messages,
        userData: previous.userData,
        currentStepId: previous.stepId,
        history: history.slice(0, -1),
        errorMessage: null,
        failedAnswer: null,
      });
    }
    return previous;
  },

  setErrorMessageInStore: (message) => set({ errorMessage: message }),
  setIsChatInitializedInStore: (isInitialized) => set({ isChatInitialized: isInitialized }),
  clearButtonsFromBotMessagesInStore: () => set(state => ({
    messages: state.messages.map(msg => 
        (msg.sender === 'bot' && msg.buttons) ? { ...msg, buttons: undefined } : msg
    )
  })),
  setMessagesDirectlyInStore: (messagesUpdater) => set(state => ({
    messages: typeof messagesUpdater === 'function' ? messagesUpdater(state.messages) : messagesUpdater
  })),
  // Deja la conversación como antes de contestar: misma pregunta, mismas opciones.
  restoreFailedAnswerInStore: (messages, failedAnswer) => set({ messages, failedAnswer }),
  clearFailedAnswerInStore: () => set({ failedAnswer: null }),
  resetChatInStore: () => {
    set(initialChatStoreState);
    set({ isChatInitialized: false });
  },
}));