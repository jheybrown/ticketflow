// pages/admin/AdminDashboard.js - Versão Corrigida
import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  LinearProgress,
  useTheme,
  alpha,
  Fade,
  Zoom,
} from "@mui/material";
import {
  People as PeopleIcon,
  Assignment as TicketIcon,
  Business as DepartmentIcon,
  CheckCircle as ResolvedIcon,
  TrendingUp as TrendingIcon,
  Speed as SpeedIcon,
  Warning as WarningIcon,
  Schedule as ScheduleIcon,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

const AdminDashboard = () => {
  const theme = useTheme();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const response = await api.get("/admin/dashboard");
      return response.data;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  const metrics = dashboardData?.global_metrics || {};
  const ticketsByDept = dashboardData?.tickets_by_department || [];
  const ticketsByPriority = dashboardData?.tickets_by_priority || [];
  const ticketsByStatus = dashboardData?.tickets_by_status || [];
  const recentActivity = dashboardData?.recent_activity || [];
  const topAgents = dashboardData?.top_agents || [];
  const slaCompliance = dashboardData?.sla_compliance || [];

  // Função segura para formatar horas
  const formatAvgHours = (value) => {
    if (value === undefined || value === null) return "0.0";
    const num = typeof value === "number" ? value : parseFloat(value);
    return isNaN(num) ? "0.0" : num.toFixed(1);
  };

  // Valores seguros com fallback e conversão para número
  const safeMetrics = {
    total_users: metrics.total_users || 0,
    total_agents: metrics.total_agents || 0,
    total_departments: metrics.total_departments || 0,
    open_tickets: metrics.open_tickets || 0,
    created_today: metrics.created_today || 0,
    resolved_today: metrics.resolved_today || 0,
    avg_resolution_hours: (() => {
      const value = metrics.avg_resolution_hours;
      if (typeof value === "number") return value;
      if (typeof value === "string") return parseFloat(value) || 0;
      return 0;
    })(),
  };

  const priorityColors = {
    urgent: "#dc2626",
    high: "#f97316",
    medium: "#eab308",
    low: "#10b981",
  };

  const statusColors = {
    open: "#f59e0b",
    in_progress: "#3b82f6",
    resolved: "#10b981",
    closed: "#64748b",
    waiting_customer: "#8b5cf6",
  };

  const statCards = [
    {
      title: "Total Usuários",
      value: safeMetrics.total_users,
      icon: <PeopleIcon sx={{ fontSize: 32 }} />,
      color: "#dc2626",
      bgColor: alpha("#dc2626", 0.1),
      subtitle: `${safeMetrics.total_agents || 0} agentes`,
    },
    {
      title: "Departamentos",
      value: safeMetrics.total_departments,
      icon: <DepartmentIcon sx={{ fontSize: 32 }} />,
      color: "#3b82f6",
      bgColor: alpha("#3b82f6", 0.1),
      subtitle: "Ativos",
    },
    {
      title: "Tickets Abertos",
      value: safeMetrics.open_tickets,
      icon: <TicketIcon sx={{ fontSize: 32 }} />,
      color: "#f59e0b",
      bgColor: alpha("#f59e0b", 0.1),
      subtitle: `${safeMetrics.created_today} hoje`,
    },
    {
      title: "Resolvidos Hoje",
      value: safeMetrics.resolved_today,
      icon: <ResolvedIcon sx={{ fontSize: 32 }} />,
      color: "#10b981",
      bgColor: alpha("#10b981", 0.1),
      subtitle: `Média ${formatAvgHours(safeMetrics.avg_resolution_hours)}h`,
    },
  ];

  return (
    <Fade in timeout={500}>
      <Box sx={{ width: "100%", p: { xs: 2, md: 3 } }}>
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            p: 3,
            mb: 3,
            borderRadius: 2,
            bgcolor: "#ffffff",
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Avatar
              sx={{
                bgcolor: alpha("#dc2626", 0.1),
                color: "#dc2626",
                width: 48,
                height: 48,
              }}
            >
              <TrendingIcon />
            </Avatar>
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{ color: "#334155" }}
              >
                Dashboard Administrativo
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b" }}>
                Visão geral do sistema e métricas de performance
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Stats Cards */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 4 }}>
          {statCards.map((card, index) => (
            <Zoom
              in
              key={index}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <Box sx={{ flex: "1 1 220px", minWidth: 220 }}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 2,
                    border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                    transition: "transform 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: theme.shadows[4],
                    },
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ color: "#64748b", mb: 0.5 }}
                        >
                          {card.title}
                        </Typography>
                        <Typography
                          variant="h3"
                          fontWeight={800}
                          sx={{ color: "#334155" }}
                        >
                          {card.value}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                          {card.subtitle}
                        </Typography>
                      </Box>
                      <Avatar
                        sx={{ bgcolor: card.bgColor, width: 48, height: 48 }}
                      >
                        {React.cloneElement(card.icon, {
                          sx: { color: card.color },
                        })}
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            </Zoom>
          ))}
        </Box>

        {/* Gráficos - Primeira Linha */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          {/* Tickets por Departamento */}
          <Box sx={{ flex: "2 1 500px", minWidth: 400 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                height: "100%",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{ color: "#334155", mb: 2 }}
              >
                Tickets por Departamento
              </Typography>
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ticketsByDept}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={alpha("#e2e8f0", 0.5)}
                    />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                        borderRadius: 8,
                      }}
                    />
                    <Bar dataKey="count" fill="#dc2626" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Box>

          {/* Tickets por Prioridade */}
          <Box sx={{ flex: "1 1 300px", minWidth: 280 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                height: "100%",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{ color: "#334155", mb: 2 }}
              >
                Tickets por Prioridade
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ticketsByPriority}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      dataKey="count"
                    >
                      {ticketsByPriority.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={priorityColors[entry.priority] || "#64748b"}
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Box>
        </Box>

        {/* Gráficos - Segunda Linha */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          {/* SLA Compliance */}
          <Box sx={{ flex: "1 1 400px", minWidth: 320 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{ color: "#334155", mb: 2 }}
              >
                SLA Compliance por Prioridade
              </Typography>
              <Box sx={{ mt: 1 }}>
                {slaCompliance.length > 0 ? (
                  slaCompliance.map((item) => {
                    const compliance =
                      item.total > 0 ? (item.met / item.total) * 100 : 0;
                    return (
                      <Box key={item.priority} sx={{ mb: 3 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            variant="body2"
                            fontWeight={500}
                            textTransform="capitalize"
                            sx={{ color: "#475569" }}
                          >
                            {item.priority}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#64748b" }}>
                            {compliance.toFixed(0)}% ({item.met}/{item.total})
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={compliance}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: alpha("#e2e8f0", 0.5),
                            "& .MuiLinearProgress-bar": {
                              bgcolor:
                                compliance >= 90
                                  ? "#10b981"
                                  : compliance >= 70
                                    ? "#f59e0b"
                                    : "#dc2626",
                              borderRadius: 4,
                            },
                          }}
                        />
                      </Box>
                    );
                  })
                ) : (
                  <Typography
                    sx={{ color: "#94a3b8", textAlign: "center", py: 4 }}
                  >
                    Nenhum dado de SLA disponível
                  </Typography>
                )}
              </Box>
            </Paper>
          </Box>

          {/* Top Agentes */}
          <Box sx={{ flex: "1 1 400px", minWidth: 320 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{ color: "#334155", mb: 2 }}
              >
                Top Agentes (últimos 30 dias)
              </Typography>
              {topAgents.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#f8fafc" }}>
                        <TableCell sx={{ fontWeight: 600 }}>Agente</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          Resolvidos
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          Tempo Médio
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topAgents.map((agent, index) => (
                        <TableRow key={agent.id} hover>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Avatar
                                sx={{
                                  width: 28,
                                  height: 28,
                                  bgcolor: "#dc2626",
                                  fontSize: 12,
                                }}
                              >
                                {index + 1}
                              </Avatar>
                              {agent.name}
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Chip
                              label={agent.resolved_count || 0}
                              size="small"
                              sx={{
                                bgcolor: alpha("#10b981", 0.1),
                                color: "#10b981",
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {typeof agent.avg_hours === "number"
                              ? `${agent.avg_hours.toFixed(1)}h`
                              : agent.avg_hours
                                ? `${parseFloat(agent.avg_hours).toFixed(1)}h`
                                : "0h"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography
                  sx={{ color: "#94a3b8", textAlign: "center", py: 4 }}
                >
                  Nenhum dado de performance disponível
                </Typography>
              )}
            </Paper>
          </Box>
        </Box>

        {/* Atividade Recente */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              p: 2.5,
              bgcolor: "#f8fafc",
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155" }}>
              Atividade Recente
            </Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Usuário</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Ação</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Descrição</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Data/Hora</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <TableRow key={index} hover>
                      <TableCell>{activity.user_name || "Sistema"}</TableCell>
                      <TableCell>
                        <Chip
                          label={activity.action}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{activity.description}</TableCell>
                      <TableCell>
                        {new Date(activity.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography sx={{ color: "#94a3b8" }}>
                        Nenhuma atividade recente
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </Fade>
  );
};

export default AdminDashboard;
