import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import authService from "../services/authService";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const userData = await authService.getCurrentUser();
        setUser(userData);
      } catch (error) {
        localStorage.removeItem("token");
        setUser(null);
      }
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const { token, user: userData } = response;
      localStorage.setItem("token", token);
      setUser(userData);
      toast.success("Login realizado com sucesso!");
      navigate("/dashboard");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao fazer login");
      return false;
    }
  };

  const loginWithSSO = async (username, password) => {
    try {
      const response = await authService.loginSSO(username, password);
      const { token, user: userData } = response;
      localStorage.setItem("token", token);
      setUser(userData);
      toast.success("Login SSO realizado com sucesso!");
      navigate("/dashboard");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro no login SSO");
      return false;
    }
  };

  const register = async (userData) => {
    try {
      await authService.register(userData);
      toast.success("Cadastro realizado com sucesso! Faça login.");
      navigate("/login");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao cadastrar");
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    toast.success("Logout realizado com sucesso!");
    navigate("/login");
  };

  const hasRole = (roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const value = {
    user,
    loading,
    login,
    loginWithSSO,
    register,
    logout,
    hasRole,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
