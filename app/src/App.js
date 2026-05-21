// App.js - Versão completa com ThemeProvider e todas as rotas
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import PrivateRoute from "./components/PrivateRoute";
import Layout from "./components/Layout";

// Importações das páginas de autenticação
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// User routes
import UserDashboard from "./pages/user/UserDashboard";
import UserTickets from "./pages/user/UserTickets";
import UserTicketDetail from "./pages/user/UserTicketDetail";
import UserTicketCreate from "./pages/user/UserTicketCreate";

// Agent routes
import AgentDashboard from "./pages/agent/AgentDashboard";
import AgentTickets from "./pages/agent/AgentTickets";
import AgentTicketDetail from "./pages/agent/AgentTicketDetail";

// Supervisor routes
import SupervisorDashboard from "./pages/supervisor/SupervisorDashboard";
import SupervisorTickets from "./pages/supervisor/SupervisorTickets";
import SupervisorReports from "./pages/supervisor/SupervisorReports";
import SupervisorTeam from "./pages/supervisor/SupervisorTeam";
import SupervisorAnalytics from "./pages/supervisor/SupervisorAnalytics";

// Admin routes
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import DepartmentManagement from "./pages/admin/DepartmentManagement";
import SLAManagement from "./pages/admin/SLAManagement";
import Settings from "./pages/admin/Settings";
import ServiceConfiguration from "./pages/admin/ServiceConfiguration";

// Shared routes
import KnowledgeBase from "./pages/knowledge/KnowledgeBase";

// Componente que redireciona para o dashboard correto baseado na role
const DashboardRedirect = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }
  if (user.role === "supervisor") {
    return <Navigate to="/supervisor/dashboard" replace />;
  }
  if (user.role === "agent") {
    return <Navigate to="/agent/dashboard" replace />;
  }
  return <Navigate to="/user/dashboard" replace />;
};

// Componente que redireciona tickets baseado na role
const TicketsRedirect = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "supervisor") {
    return <Navigate to="/supervisor/tickets" replace />;
  }
  if (user.role === "agent") {
    return <Navigate to="/agent/tickets" replace />;
  }
  return <Navigate to="/user/tickets" replace />;
};

// Componente que redireciona ticket detail baseado na role
const TicketDetailRedirect = () => {
  const { user } = useAuth();
  const id = window.location.pathname.split("/").pop();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "supervisor") {
    return <Navigate to={`/supervisor/tickets/${id}`} replace />;
  }
  if (user.role === "agent") {
    return <Navigate to={`/agent/tickets/${id}`} replace />;
  }
  return <Navigate to={`/user/tickets/${id}`} replace />;
};

// Componente que redireciona create ticket
const CreateTicketRedirect = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "user") {
    return <Navigate to="/user/tickets/create" replace />;
  }
  return <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ==================== ROTAS DO USER ==================== */}
          <Route
            path="/user/dashboard"
            element={
              <PrivateRoute allowedRoles={["user"]}>
                <Layout>
                  <UserDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/user/tickets"
            element={
              <PrivateRoute allowedRoles={["user"]}>
                <Layout>
                  <UserTickets />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/user/tickets/create"
            element={
              <PrivateRoute allowedRoles={["user"]}>
                <Layout>
                  <UserTicketCreate />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/user/tickets/:id"
            element={
              <PrivateRoute allowedRoles={["user"]}>
                <Layout>
                  <UserTicketDetail />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* ==================== ROTAS DO AGENT ==================== */}
          <Route
            path="/agent/dashboard"
            element={
              <PrivateRoute allowedRoles={["agent"]}>
                <Layout>
                  <AgentDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/agent/tickets"
            element={
              <PrivateRoute allowedRoles={["agent"]}>
                <Layout>
                  <AgentTickets />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/agent/tickets/:id"
            element={
              <PrivateRoute allowedRoles={["agent"]}>
                <Layout>
                  <AgentTicketDetail />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* ==================== ROTAS DO SUPERVISOR ==================== */}
          <Route
            path="/supervisor/dashboard"
            element={
              <PrivateRoute allowedRoles={["supervisor"]}>
                <Layout>
                  <SupervisorDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/supervisor/tickets"
            element={
              <PrivateRoute allowedRoles={["supervisor"]}>
                <Layout>
                  <SupervisorTickets />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/supervisor/tickets/:id"
            element={
              <PrivateRoute allowedRoles={["supervisor"]}>
                <Layout>
                  <SupervisorTickets />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/supervisor/reports"
            element={
              <PrivateRoute allowedRoles={["supervisor"]}>
                <Layout>
                  <SupervisorReports />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/supervisor/team"
            element={
              <PrivateRoute allowedRoles={["supervisor"]}>
                <Layout>
                  <SupervisorTeam />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/supervisor/analytics"
            element={
              <PrivateRoute allowedRoles={["supervisor"]}>
                <Layout>
                  <SupervisorAnalytics />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* ==================== ROTAS DO ADMIN ==================== */}
          <Route
            path="/admin"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <Layout>
                  <UserManagement />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/departments"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <Layout>
                  <DepartmentManagement />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/services"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <Layout>
                  <ServiceConfiguration />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/sla"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <Layout>
                  <SLAManagement />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <Layout>
                  <Settings />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* ==================== BASE DE CONHECIMENTO - COMPARTILHADA ==================== */}
          <Route
            path="/knowledge"
            element={
              <PrivateRoute
                allowedRoles={["user", "agent", "supervisor", "admin"]}
              >
                <Layout>
                  <KnowledgeBase />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* ==================== REDIRECIONADORES ==================== */}
          {/* Mantém compatibilidade com URLs antigas */}
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/tickets" element={<TicketsRedirect />} />
          <Route path="/tickets/create" element={<CreateTicketRedirect />} />
          <Route path="/tickets/:id" element={<TicketDetailRedirect />} />

          {/* ==================== FALLBACK ==================== */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
