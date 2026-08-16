import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    api
      .get('/notifications')
      .then((res) => mounted && setNotifications(res.data))
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [user]);

  return { notifications };
}
