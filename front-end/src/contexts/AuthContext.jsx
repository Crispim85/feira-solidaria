/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react";
import usuarioService from "../services/usuarioService";

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      localStorage.removeItem("user");
      setLoading(false);
      return;
    }

    usuarioService
      .getMe()
      .then((data) => {
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, senha) => {
    try {
      const data = await usuarioService.login(email, senha);
      if (!data?.token) {
        throw new Error("Token não recebido");
      }

      localStorage.setItem("token", data.token);
      const me = data.user || (await usuarioService.getMe());
      setUser(me);
      localStorage.setItem("user", JSON.stringify(me));

      return { success: true, user: me };
    } catch (error) {
      console.error("Erro no login:", error);
      const message = error?.response?.data?.error || "Email ou senha inválidos";
      return { success: false, error: message };
    }
  };

  const register = async (name, email, senha) => {
    try {
      const data = await usuarioService.addNovoUsuario({
        nome: name,
        email,
        senha,
      });

      if (data?.token) {
        localStorage.setItem("token", data.token);
        const me = await usuarioService.getMe();
        setUser(me);
        localStorage.setItem("user", JSON.stringify(me));
        return { success: true, user: me };
      }

      return { success: false, message: "Token não recebido após cadastro" };
    } catch (error) {
      console.error("Erro no registro:", error);
      const message = error?.response?.data?.error || "Erro ao registrar usuário";
      return { success: false, message };
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    if (updatedUser) {
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } else {
      localStorage.removeItem("user");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateUser,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
