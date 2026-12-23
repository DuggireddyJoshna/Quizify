import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socketInstance = null;

const readStoredToken = () =>
  localStorage.getItem('quizify_token') || sessionStorage.getItem('quizify_token') || '';

export const getSocket = () => {
  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
      auth: {
        token: readStoredToken(),
      },
    });
  } else {
    socketInstance.auth = {
      token: readStoredToken(),
    };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
  }
  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
