import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export function useSocket(userId) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!userId) return undefined;

    const socket = io('/', { path: '/socket.io' });
    socketRef.current = socket;
    socket.emit('identify', userId);

    return () => {
      socket.disconnect();
    };
  }, [userId]);

  return socketRef;
}
