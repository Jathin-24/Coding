import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import notificationService from '../services/notificationService';
import { sendNotification } from '../redux/slices/notificationSlice';

export const useNotifications = () => {
  const dispatch = useDispatch();
  const listenersRef = useRef(null);

  useEffect(() => {
    listenersRef.current = notificationService.setupListeners((notification) => {
      dispatch(
        sendNotification({
          id: notification.request.identifier,
          title: notification.request.content.title,
          body: notification.request.content.body,
          timestamp: new Date().toISOString(),
        })
      );
    });

    return () => {
      if (listenersRef.current) {
        notificationService.removeListeners(listenersRef.current);
      }
    };
  }, [dispatch]);

  const sendAlert = async (title, body) => {
    return notificationService.sendImmediateNotification(title, body);
  };

  const scheduleAlert = async (title, body, delaySeconds) => {
    return notificationService.scheduleNotification(title, body, delaySeconds);
  };

  return { sendAlert, scheduleAlert };
};

export default useNotifications;