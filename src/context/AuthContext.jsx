import { createContext, useContext, useEffect, useState } from "react";
import axiosClient, { setAccessToken } from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    const res = await axiosClient.get("/users/me");
    setUser(res.data);
    return res.data;
  };

  // Restores session on browser refresh OR after Google/GitHub OAuth2 redirect
  const restoreSession = async () => {
    try {
      const res = await axiosClient.post("/auth/refresh");
      setAccessToken(res.data.accessToken);
      if (res.data.userDto) {
        setUser(res.data.userDto);
      } else {
        await fetchCurrentUser();
      }
    } catch {
      setAccessToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();
  }, []);

  const login = async (email, password) => {
    const res = await axiosClient.post("/auth/login", { email, password });
    setAccessToken(res.data.accessToken);
    if (res.data.userDto) {
      setUser(res.data.userDto);
    } else {
      await fetchCurrentUser();
    }
  };

  const register = async (name, email, password) => {
    await axiosClient.post("/auth/register", { name, email, password });
    await login(email, password);
  };

  const logout = async () => {
    try {
      await axiosClient.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const isAdmin =
    user?.roles?.some((r) => (typeof r === "string" ? r : r.name) === "ROLE_ADMIN") ?? false;

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin, login, register, logout, restoreSession }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
