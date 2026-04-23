import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { UserRole } from "@/lib/mockData";

interface User {
  name: string;
  email: string;
  role: UserRole;
}

interface AuthContextValue {
  user: User | null;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const ROLE_NAMES: Record<UserRole, string> = {
  admin: "Administrador",
  medico: "Dra. Helena Martins",
  recepcao: "Mariana Recepção",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("oftalmocare_user");
    if (raw) setUser(JSON.parse(raw));
  }, []);

  const login = (email: string, role: UserRole) => {
    const u: User = { email, role, name: ROLE_NAMES[role] };
    localStorage.setItem("oftalmocare_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("oftalmocare_user");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
