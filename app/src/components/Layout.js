// Layout.js - Com logo e tema claro/escuro
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  useTheme,
  useMediaQuery,
  Menu,
  MenuItem,
  Avatar,
  Badge,
  Tooltip,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  Collapse,
  CircularProgress,
  Switch,
  FormControlLabel,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import {
  Dashboard as DashboardIcon,
  ConfirmationNumber as TicketIcon,
  AddCircle as AddTicketIcon,
  School as KnowledgeIcon,
  Assessment as ReportsIcon,
  People as UsersIcon,
  Business as DepartmentsIcon,
  Timer as SLAIcon,
  AdminPanelSettings as AdminIcon,
  ExpandLess,
  ExpandMore,
  Home as HomeIcon,
  Security as SecurityIcon,
  Email as EmailIcon,
  Backup as BackupIcon,
  Assessment as AssessmentIcon,
  Build as BuildIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import { useThemeContext } from "../context/ThemeContext";
import logoImage from "../assets/logo.png";
import logoDarkImage from "../assets/logo-dark.png";

const drawerWidth = 280;

const Layout = ({ children }) => {
  const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openAdminMenu, setOpenAdminMenu] = useState(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, hasRole, loading } = useAuth();
  const { mode, toggleTheme } = useThemeContext();

  const isAdmin = user?.role === "admin";
  const isAgent = user?.role === "agent" || user?.role === "supervisor";
  const isRegularUser = user?.role === "user";

  // Verificar se logo existe, caso contrário usar texto
  const [logoExists, setLogoExists] = useState(false);
  const [logoDarkExists, setLogoDarkExists] = useState(false);

  useEffect(() => {
    // Verificar se as imagens de logo existem
    const img = new Image();
    img.src = logoImage;
    img.onload = () => setLogoExists(true);

    const imgDark = new Image();
    imgDark.src = logoDarkImage;
    imgDark.onload = () => setLogoDarkExists(true);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setOpen(false);
    } else {
      setOpen(true);
    }
  }, [isMobile]);

  useEffect(() => {
    if (location.pathname.startsWith("/admin")) {
      setOpenAdminMenu(true);
    }
  }, [location.pathname]);

  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  const getInitials = (name) => {
    return (
      name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase() || "U"
    );
  };

  const isSelected = (path) => {
    if (path === "/tickets" && location.pathname === "/tickets") return true;
    if (path === "/tickets/create" && location.pathname === "/tickets/create")
      return true;
    if (
      path.startsWith("/tickets/") &&
      location.pathname.match(/^\/tickets\/\d+$/)
    )
      return true;
    if (path === "/admin" && location.pathname === "/admin") return true;
    if (path !== "/" && location.pathname.startsWith(path) && path !== "/admin")
      return true;
    return location.pathname === path;
  };

  // ==================== MENU PARA ADMIN ====================
  const adminMenuItems = [
    {
      text: "Dashboard Admin",
      icon: <DashboardIcon />,
      path: "/admin",
      roles: ["admin"],
      description: "Visão geral do sistema",
    },
    {
      text: "Gestão de Usuários",
      icon: <UsersIcon />,
      path: "/admin/users",
      roles: ["admin"],
      description: "CRUD de usuários",
    },
    {
      text: "Gestão de Departamentos",
      icon: <DepartmentsIcon />,
      path: "/admin/departments",
      roles: ["admin"],
      description: "Departamentos e membros",
    },
    {
      text: "Configuração de Serviços",
      icon: <BuildIcon />,
      path: "/admin/services",
      roles: ["admin"],
      description: "Gerencie tipos de serviço e subcategorias",
    },
    {
      text: "Configurações de SLA",
      icon: <SLAIcon />,
      path: "/admin/sla",
      roles: ["admin"],
      description: "Políticas de SLA",
    },
    {
      text: "Configurações do Sistema",
      icon: <SettingsIcon />,
      path: "/settings",
      roles: ["admin"],
      description: "Configurações gerais",
    },
    {
      text: "Relatórios",
      icon: <AssessmentIcon />,
      path: "/reports",
      roles: ["admin"],
      description: "Relatórios do sistema",
    },
    {
      text: "Base de Conhecimento",
      icon: <KnowledgeIcon />,
      path: "/knowledge",
      roles: ["admin"],
      description: "Artigos e documentação",
    },
  ];

  // ==================== MENU PARA AGENT/SUPERVISOR ====================
  const agentMenuItems = [
    {
      text: "Dashboard",
      icon: <DashboardIcon />,
      path: "/dashboard",
      roles: ["agent", "supervisor"],
    },
    {
      text: "Meus Tickets",
      icon: <TicketIcon />,
      path: "/tickets",
      roles: ["agent", "supervisor"],
    },
    {
      text: "Base de Conhecimento",
      icon: <KnowledgeIcon />,
      path: "/knowledge",
      roles: ["agent", "supervisor"],
    },
  ];

  const agentReportItems = [
    {
      text: "Relatórios",
      icon: <AssessmentIcon />,
      path: "/reports",
      roles: ["supervisor"],
    },
  ];

  // ==================== MENU PARA USUÁRIO COMUM ====================
  const userMenuItems = [
    {
      text: "Dashboard",
      icon: <DashboardIcon />,
      path: "/dashboard",
      roles: ["user"],
    },
    {
      text: "Meus Tickets",
      icon: <TicketIcon />,
      path: "/tickets",
      roles: ["user"],
    },
    {
      text: "Novo Ticket",
      icon: <AddTicketIcon />,
      path: "/tickets/create",
      roles: ["user"],
    },
    {
      text: "Base de Conhecimento",
      icon: <KnowledgeIcon />,
      path: "/knowledge",
      roles: ["user"],
    },
  ];

  // Loading state
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );
  }

  // ==================== RENDER MENU BASEADO NO ROLE ====================
  const renderMenu = () => {
    if (isAdmin) {
      return (
        <List sx={{ flex: 1, px: 1, py: 2 }}>
          {adminMenuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={isSelected(item.path)}
                sx={{
                  borderRadius: 2,
                  "&.Mui-selected": {
                    bgcolor: "rgba(220, 38, 38, 0.1)",
                    "&:hover": { bgcolor: "rgba(220, 38, 38, 0.15)" },
                    "& .MuiListItemIcon-root": { color: "#dc2626" },
                    "& .MuiListItemText-primary": {
                      color: "#dc2626",
                      fontWeight: 600,
                    },
                  },
                  "&:hover": { bgcolor: "rgba(0, 0, 0, 0.04)" },
                }}
              >
                <ListItemIcon sx={{ color: "#64748b", minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  secondary={item.description}
                  secondaryTypographyProps={{
                    fontSize: "0.7rem",
                    color: "text.secondary",
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      );
    }

    if (isAgent) {
      return (
        <List sx={{ flex: 1, px: 1, py: 2 }}>
          {agentMenuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={isSelected(item.path)}
                sx={{
                  borderRadius: 2,
                  "&.Mui-selected": {
                    bgcolor: "rgba(220, 38, 38, 0.1)",
                    "&:hover": { bgcolor: "rgba(220, 38, 38, 0.15)" },
                    "& .MuiListItemIcon-root": { color: "#dc2626" },
                    "& .MuiListItemText-primary": {
                      color: "#dc2626",
                      fontWeight: 600,
                    },
                  },
                  "&:hover": { bgcolor: "rgba(0, 0, 0, 0.04)" },
                }}
              >
                <ListItemIcon sx={{ color: "#64748b", minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}

          {/* Relatórios para supervisor */}
          {user?.role === "supervisor" && (
            <>
              <Divider sx={{ my: 2 }} />
              {agentReportItems.map((item) => (
                <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => navigate(item.path)}
                    selected={isSelected(item.path)}
                    sx={{
                      borderRadius: 2,
                      "&.Mui-selected": {
                        bgcolor: "rgba(220, 38, 38, 0.1)",
                        "&:hover": { bgcolor: "rgba(220, 38, 38, 0.15)" },
                        "& .MuiListItemIcon-root": { color: "#dc2626" },
                        "& .MuiListItemText-primary": {
                          color: "#dc2626",
                          fontWeight: 600,
                        },
                      },
                      "&:hover": { bgcolor: "rgba(0, 0, 0, 0.04)" },
                    }}
                  >
                    <ListItemIcon sx={{ color: "#64748b", minWidth: 40 }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.text} />
                  </ListItemButton>
                </ListItem>
              ))}
            </>
          )}
        </List>
      );
    }

    // Usuário comum
    return (
      <List sx={{ flex: 1, px: 1, py: 2 }}>
        {userMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              onClick={() => navigate(item.path)}
              selected={isSelected(item.path)}
              sx={{
                borderRadius: 2,
                "&.Mui-selected": {
                  bgcolor: "rgba(220, 38, 38, 0.1)",
                  "&:hover": { bgcolor: "rgba(220, 38, 38, 0.15)" },
                  "& .MuiListItemIcon-root": { color: "#dc2626" },
                  "& .MuiListItemText-primary": {
                    color: "#dc2626",
                    fontWeight: 600,
                  },
                },
                "&:hover": { bgcolor: "rgba(0, 0, 0, 0.04)" },
              }}
            >
              <ListItemIcon sx={{ color: "#64748b", minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    );
  };

  // Logo component
  const Logo = () => {
    const currentLogo =
      mode === "dark" && logoDarkExists ? logoDarkImage : logoImage;
    const hasLogo = mode === "dark" ? logoDarkExists : logoExists;

    if (hasLogo) {
      return (
        <Box
          component="img"
          src={currentLogo}
          alt="Logo"
          sx={{
            height: 40,
            width: "auto",
            objectFit: "contain",
          }}
        />
      );
    }

    return (
      <Typography variant="h6" noWrap sx={{ fontWeight: 700 }}>
        <span style={{ color: "#dc2626" }}>Ticket</span>Flow
      </Typography>
    );
  };

  // ==================== RENDER ====================
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* APP BAR */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          backgroundColor: "background.paper",
          color: "text.primary",
          boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <IconButton
              color="inherit"
              onClick={handleDrawerToggle}
              edge="start"
            >
              <MenuIcon />
            </IconButton>
            <Logo />
            <Typography variant="h6" noWrap sx={{ fontWeight: 700 }}>
              <span style={{ color: "#dc2626" }}>Tiko</span> Management System
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {/* Theme Toggle Button */}
            <Tooltip title={mode === "dark" ? "Modo Claro" : "Modo Escuro"}>
              <IconButton onClick={toggleTheme} color="inherit">
                {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Notificações">
              <IconButton>
                <Badge badgeContent={3} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            <Tooltip title="Perfil">
              <IconButton onClick={handleMenuOpen} size="small">
                <Avatar
                  sx={{
                    bgcolor: "#dc2626",
                    width: 35,
                    height: 35,
                    fontSize: "0.875rem",
                  }}
                >
                  {getInitials(user?.name)}
                </Avatar>
              </IconButton>
            </Tooltip>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              PaperProps={{ sx: { mt: 1, minWidth: 200, borderRadius: 2 } }}
            >
              <MenuItem onClick={handleMenuClose}>
                <PersonIcon sx={{ mr: 1, fontSize: 20 }} />
                <Typography>Meu Perfil</Typography>
              </MenuItem>
              <MenuItem onClick={toggleTheme}>
                {mode === "dark" ? (
                  <LightModeIcon sx={{ mr: 1, fontSize: 20 }} />
                ) : (
                  <DarkModeIcon sx={{ mr: 1, fontSize: 20 }} />
                )}
                <Typography>
                  {mode === "dark" ? "Modo Claro" : "Modo Escuro"}
                </Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout}>
                <LogoutIcon sx={{ mr: 1, fontSize: 20, color: "#dc2626" }} />
                <Typography color="#dc2626">Sair</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* SIDEBAR DRAWER */}
      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={open}
        onClose={handleDrawerToggle}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        <Toolbar sx={{ justifyContent: "flex-end" }}>
          <IconButton onClick={handleDrawerToggle}>
            <ChevronLeftIcon />
          </IconButton>
        </Toolbar>

        {/* Logo no sidebar */}

        {/* Perfil do usuário */}
        <Box
          sx={{
            p: 2,
            textAlign: "center",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Logado como
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            {user?.name}
          </Typography>
          <Chip
            label={user?.role?.toUpperCase()}
            size="small"
            sx={{
              mt: 1,
              bgcolor:
                user?.role === "admin"
                  ? "#dc2626"
                  : user?.role === "supervisor"
                    ? "#f59e0b"
                    : user?.role === "agent"
                      ? "#10b981"
                      : "#6366f1",
              color: "white",
              fontWeight: 500,
            }}
          />
        </Box>

        <Divider />

        {/* Menu Dinâmico baseado no role */}
        {renderMenu()}

        {/* Footer */}
        <Box
          sx={{
            p: 2,
            borderTop: "1px solid",
            borderColor: "divider",
            textAlign: "center",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            TicketFlow v1.0.0
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {isAdmin
              ? "Painel Administrativo"
              : isAgent
                ? "Painel de Atendimento"
                : "Sistema de Tickets"}
          </Typography>
        </Box>
      </Drawer>

      {/* MAIN CONTENT */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          backgroundColor: "background.default",
          minHeight: "100vh",
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
