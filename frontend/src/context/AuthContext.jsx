import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);
const STORAGE_KEY = "myblog.user";

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const login = (userData, accessToken) => {
    if (accessToken) localStorage.setItem("accessToken", accessToken);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    try {
      await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1"}/auth/logout`,
        { method: "POST", credentials: "include" },
      );
    } catch {
      /* network error — still clear locally */
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

export { AuthProvider, useAuth };