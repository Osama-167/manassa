import { io } from 'socket.io-client';
import ip from '../ip';
import { getToken } from './api';

let socket;
export function getClassroomSocket() {
  if (!socket) {
    socket = io(ip, { autoConnect: false, auth: { token: getToken() } });
  }
  socket.auth = { token: getToken() };
  return socket;
}

export function disconnectClassroomSocket() {
  if (socket?.connected) socket.disconnect();
}
