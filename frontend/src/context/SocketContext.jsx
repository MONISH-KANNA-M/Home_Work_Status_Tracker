'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import socketManager from '../lib/socket';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      const socketInstance = socketManager.connect(user);
      setSocket(socketInstance);

      // Listen for homework submissions
      socketInstance.on('homeworkSubmitted', (data) => {
        if (user.role === 'teacher') {
          setNotifications(prev => [...prev, {
            id: Date.now(),
            type: 'submission',
            message: data.message,
            details: data.details,
            timestamp: new Date()
          }]);
        }
      });

      // Listen for status updates
      socketInstance.on('statusUpdated', (data) => {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          type: 'status',
          message: data.message,
          homework: data.homework,
          updatedBy: data.updatedBy,
          timestamp: new Date()
        }]);
      });

      // Listen for deletions
      socketInstance.on('homeworkDeleted', (data) => {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          type: 'deletion',
          message: data.message,
          deletedBy: data.deletedBy,
          timestamp: new Date()
        }]);
      });

      return () => {
        socketManager.disconnect();
        setSocket(null);
      };
    }
  }, [user]);

  const clearNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const value = {
    socket,
    notifications,
    clearNotification,
    clearAllNotifications
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};