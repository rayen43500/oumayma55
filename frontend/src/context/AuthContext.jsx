import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { authService } from '../services/authService';
import { io } from 'socket.io-client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [nonLues, setNonLues] = useState(0);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .getMe()
      .then((res) => {
        const userData = res.data.data || res.data;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!user || !token) return;

    const s = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: { token },
    });
    s.on('notification', (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setNonLues((n) => n + 1);
    });
    s.on('tracking_update', () => {
      fetchNotifications();
    });
    setSocket(s);
    return () => s.disconnect();
  }, [user?._id]);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications);
      setNonLues(data.nonLues);
    } catch {}
  };

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user?._id]);

  const login = async (email, motDePasse) => {
    const { data } = await authService.login({ email, motDePasse });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    socket?.disconnect();
  };

  const isAdmin = user?.role === 'admin';
  const isAgent = user?.role === 'agent';
  const isClient = user?.role === 'client';
  const canManage = isAdmin || isAgent;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAdmin,
        isAgent,
        isClient,
        canManage,
        notifications,
        nonLues,
        fetchNotifications,
        markAllRead: async () => {
          await api.put('/notifications/read-all');
          setNonLues(0);
          setNotifications((n) => n.map((x) => ({ ...x, lue: true })));
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
