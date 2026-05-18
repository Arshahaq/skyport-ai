import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Role = "passenger" | "authority" | "captain";

export interface SessionUser {
  email: string;
  role: Role;
  name: string;
  signedInAt: number;
}

interface AuthContextValue {
  user: SessionUser | null;
  isAuthLoading: boolean;
  login: (user: SessionUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "aerosync.session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SessionUser;
        if (parsed?.role && parsed?.email) {
          setUser(parsed);
          console.log("[Auth] restored session", parsed);
        }
      }
    } catch (e) {
      console.warn("[Auth] failed to restore session", e);
      localStorage.removeItem(STORAGE_KEY);
    }
    setIsAuthLoading(false);
  }, []);

  const login = (u: SessionUser) => {
    setUser(u);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    console.log("[Auth] login", u);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    console.log("[Auth] logout");
  };

  return (
    <AuthContext.Provider value={{ user, isAuthLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
