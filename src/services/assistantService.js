import api from '../utils/api';

export const assistantAPI = {
  chat: (message, page, history = []) =>
    api.post(
      '/assistant/chat',
      {
        message,
        page,
        history,
      },
      {
        timeout: 15000,
      }
    ),
};
