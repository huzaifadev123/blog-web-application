/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiClient } from "../api/apiClient.js";

const AuthContext = createContext(null);
const USER_KEY = "my-blog-user";

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) || null; } catch { return null; }
  });

  useEffect(() => {
    apiClient.setAuthFailureHandler(() => {
      apiClient.setToken(null);
      localStorage.removeItem(USER_KEY);
      setUser(null);
    });
    return () => apiClient.setAuthFailureHandler(null);
  }, []);

  // Restore the module-scoped access token from the refresh cookie once per mount.
  useEffect(() => {
    if (!user) return;
    apiClient.post("/auth/refresh")
      .then((result) => {
        apiClient.setToken(result.data?.accessToken);
        if (result.data?.user) {
          setUser(result.data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(result.data.user));
        }
      })
      .catch(() => {
        apiClient.setToken(null);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = (userData, accessToken) => {
    apiClient.setToken(accessToken);
    setUser(userData);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  };

  const updateUser = useCallback((userData) => {
    setUser(userData);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  }, []);

  const logout = async () => {
    try { await apiClient.post("/auth/logout"); } catch { /* session may already be expired */ }
    apiClient.setToken(null);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, login, logout, updateUser, isAuthenticated: Boolean(user) }),
    [user, updateUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const useAuth = () => useContext(AuthContext);

export { AuthProvider, useAuth };
