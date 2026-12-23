// Topes de `/api/chat` (AC-21): acotan lo que se manda al modelo. Van aparte del esquema para que el chat no descargue Zod.
export const MAX_QUESTION_LENGTH = 500;
export const MAX_HISTORY_MESSAGES = 6;
export const MAX_HISTORY_MESSAGE_LENGTH = 3000;
