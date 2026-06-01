import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "patient" | "doctor" | "admin";

export interface AuthSession {
  role: Role;
  patient_id?: number;
  doctor_id?: number;
}

interface AuthContextValue {
  session: AuthSession | null;
  loading: boolean;
  setSession: (s: AuthSession | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "rgh_session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (raw) setSessionState(JSON.parse(raw));
    } catch {}
    setLoading(false);
  }, []);

  const setSession = (s: AuthSession | null) => {
    setSessionState(s);
    if (typeof window !== "undefined") {
      if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      else localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <AuthContext.Provider value={{ session, loading, setSession, logout: () => setSession(null) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function dashboardPathFor(role: Role): string {
  if (role === "patient") return "/patient/dashboard";
  if (role === "doctor") return "/doctor/dashboard";
  return "/admin/dashboard";
}
