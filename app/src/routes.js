// routes.js - CORRIGIDO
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

// Shared routes
import KnowledgeBase from "./pages/knowledge/KnowledgeBase";

export const routes = [
  // Public routes
  { path: "/login", component: Login, private: false },
  { path: "/register", component: Register, private: false },

  // ==================== ROTAS DO USER ====================
  {
    path: "/user/dashboard",
    component: UserDashboard,
    private: true,
    roles: ["user"],
  },
  {
    path: "/user/tickets",
    component: UserTickets,
    private: true,
    roles: ["user"],
  },
  {
    path: "/user/tickets/create",
    component: UserTicketCreate,
    private: true,
    roles: ["user"],
  },
  {
    path: "/user/tickets/:id",
    component: UserTicketDetail,
    private: true,
    roles: ["user"],
  },

  // ==================== ROTAS DO AGENT ====================
  {
    path: "/agent/dashboard",
    component: AgentDashboard,
    private: true,
    roles: ["agent"],
  },
  {
    path: "/agent/tickets",
    component: AgentTickets,
    private: true,
    roles: ["agent"],
  },
  {
    path: "/agent/tickets/:id",
    component: AgentTicketDetail,
    private: true,
    roles: ["agent"],
  },

  // ==================== ROTAS DO SUPERVISOR ====================
  {
    path: "/supervisor/dashboard",
    component: SupervisorDashboard,
    private: true,
    roles: ["supervisor"],
  },
  {
    path: "/supervisor/tickets",
    component: SupervisorTickets,
    private: true,
    roles: ["supervisor"],
  },
  {
    path: "/supervisor/reports",
    component: SupervisorReports,
    private: true,
    roles: ["supervisor"],
  },
  {
    path: "/supervisor/team",
    component: SupervisorTeam,
    private: true,
    roles: ["supervisor"],
  },
  {
    path: "/supervisor/analytics",
    component: SupervisorAnalytics,
    private: true,
    roles: ["supervisor"],
  },

  // ==================== ROTAS DO ADMIN ====================
  {
    path: "/admin",
    component: AdminDashboard,
    private: true,
    roles: ["admin"],
  },
  {
    path: "/admin/users",
    component: UserManagement,
    private: true,
    roles: ["admin"],
  },
  {
    path: "/admin/departments",
    component: DepartmentManagement,
    private: true,
    roles: ["admin"],
  },
  {
    path: "/admin/sla",
    component: SLAManagement,
    private: true,
    roles: ["admin"],
  },
  {
    path: "/settings",
    component: Settings,
    private: true,
    roles: ["admin"],
  },

  // ==================== ROTAS COMPARTILHADAS ====================
  {
    path: "/knowledge",
    component: KnowledgeBase,
    private: true,
    roles: ["user", "agent", "supervisor", "admin"],
  },

  // ==================== REDIRECIONAMENTOS (MANTER COMPATIBILIDADE) ====================
  {
    path: "/dashboard",
    component: null,
    private: true,
    redirect: true,
    roles: ["user", "agent", "supervisor", "admin"],
  },
  {
    path: "/tickets",
    component: null,
    private: true,
    redirect: true,
    roles: ["user", "agent", "supervisor"],
  },
  {
    path: "/tickets/create",
    component: null,
    private: true,
    redirect: true,
    roles: ["user"],
  },
  {
    path: "/tickets/:id",
    component: null,
    private: true,
    redirect: true,
    roles: ["user", "agent", "supervisor"],
  },
];
