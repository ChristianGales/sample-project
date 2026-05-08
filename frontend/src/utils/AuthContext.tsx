"use client"
import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { apiUsers } from "@/utils/api";
// interface User {
//   id: number;
//   firstName: string;
//   lastName: string;
//   email: string;
//   role: "student" | "employee" | "superadmin";
// }

interface AuthContextProps {
  user: string | null;
  token: string | null;
  role: string | null;
  schoolyear: string | null;
  semester: string | null;
  login: (user: string, token: string, schoolyear: string, semester: string, role: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps>({
  user: null,
  role: null,
  token: null,
  schoolyear: null,
  semester: null,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [schoolyear, setSchoolyear] = useState<string | null>(null);
  const [semester, setSemester] = useState<string | null>(null);

  // ✅ Load data from sessionStorage/localStorage on page load
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    const storedSchoolyear = sessionStorage.getItem("schoolyear");
    const storedSemester = sessionStorage.getItem("semester");
    const storedRole = sessionStorage.getItem("role");
    if (storedUser) {
      setUser(storedUser);
      setToken(storedToken);
      setSchoolyear(storedSchoolyear || null);
      setSemester(storedSemester || null);
      setRole(storedRole);
    }
  }, []);

  // ✅ Login function
  const login = (userData: string, authToken: string, schoolyear: string, semester: string, role:string) => {
    setUser(userData);
    setToken(authToken);
    setSchoolyear(schoolyear);
    setSemester(semester);
    setRole(role);
    // Store token in localStorage (persists across sessions)
    localStorage.setItem("token", authToken);

    // Store user info in sessionStorage (clears on tab close for security)
    sessionStorage.setItem("user", `${userData}`);
    sessionStorage.setItem("schoolyear", schoolyear);
    sessionStorage.setItem("semester", semester);
    sessionStorage.setItem("role", role);
  };

  // ✅ Logout function
  const logout = () => {
    setUser(null);
    setToken(null);
    setSchoolyear(null);
    setSemester(null);

    localStorage.removeItem("token"); // Remove only token (keeps other local storage data)
    sessionStorage.clear(); // Clear user session
  };

  return (
    <AuthContext.Provider value={{ user, token, schoolyear, role, semester, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// ✅ Hook for accessing authentication data
export const useAuth = () => useContext(AuthContext);
