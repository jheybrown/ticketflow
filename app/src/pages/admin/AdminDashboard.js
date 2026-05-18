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
} from "@mui/material";
import {
  People as PeopleIcon,
  Assignment as TicketIcon,
  Business as DepartmentIcon,
  CheckCircle as ResolvedIcon,
  TrendingUp as TrendingIcon,
  Speed as SpeedIcon,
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
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

const AdminDashboard = () => {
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
      value: metrics.total_users || 0,
      icon: <PeopleIcon sx={{ fontSize: 32 }} />,
      color: "#dc2626",
      bgColor: "#fee2e2",
      subtitle: `${metrics.total_agents || 0} agentes`,
    },
    {
      title: "Departamentos",
      value: metrics.total_departments || 0,
      icon: <DepartmentIcon sx={{ fontSize: 32 }} />,
      color: "#3b82f6",
      bgColor: "#dbeafe",
      subtitle: "Ativos",
    },
    {
      title: "Tickets Abertos",
      value: metrics.open_tickets || 0,
      icon: <TicketIcon sx={{ fontSize: 32 }} />,
      color: "#f59e0b",
      bgColor: "#fef3c7",
      subtitle: `${metrics.created_today || 0} hoje`,
    },
    {
      title: "Resolvidos Hoje",
      value: metrics.resolved_today || 0,
      icon: <ResolvedIcon sx={{ fontSize: 32 }} />,
      color: "#10b981",
      bgColor: "#d1fae5",
      subtitle: `Média ${metrics.avg_resolution_hours?.toFixed(1) || 0}h`,
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Dashboard Administrativo
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4}>
        Visão geral do sistema e métricas de performance
      </Typography>

      {/* Stats Cards - Flexbox */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          mb: 4,
          "& > *": {
            flex: "1 1 220px",
            minWidth: "220px",
          },
        }}
      >
        {statCards.map((card, index) => (
          <Card key={index} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="flex-start"
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    variant="body2"
                    gutterBottom
                  >
                    {card.title}
                  </Typography>
                  <Typography variant="h3" fontWeight={700}>
                    {card.value}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {card.subtitle}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    bgcolor: card.bgColor,
                    borderRadius: 2,
                    p: 1.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {React.cloneElement(card.icon, { sx: { color: card.color } })}
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Gráficos - Flexbox 2 colunas */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {/* Gráfico de barras - Tickets por departamento */}
        <Box sx={{ flex: "2 1 500px" }}>
          <Card sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Tickets por Departamento
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ticketsByDept}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#dc2626" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Gráfico de pizza - Tickets por prioridade */}
        <Box sx={{ flex: "1 1 300px" }}>
          <Card sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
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
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Segunda linha de gráficos */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {/* SLA Compliance */}
        <Box sx={{ flex: "1 1 400px" }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                SLA Compliance por Prioridade
              </Typography>
              <Box sx={{ mt: 2 }}>
                {slaCompliance.map((item) => {
                  const compliance =
                    item.total > 0 ? (item.met / item.total) * 100 : 0;
                  return (
                    <Box key={item.priority} sx={{ mb: 3 }}>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography
                          variant="body2"
                          fontWeight={500}
                          textTransform="capitalize"
                        >
                          {item.priority}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {compliance.toFixed(0)}% ({item.met}/{item.total})
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={compliance}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: "#fee2e2",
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
                })}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Top Agentes */}
        <Box sx={{ flex: "1 1 400px" }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top Agentes (últimos 30 dias)
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Agente</TableCell>
                      <TableCell align="right">Resolvidos</TableCell>
                      <TableCell align="right">Tempo Médio</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {topAgents.map((agent, index) => (
                      <TableRow key={agent.id} hover>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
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
                            label={agent.resolved_count}
                            size="small"
                            sx={{ bgcolor: "#d1fae5", color: "#10b981" }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          {agent.avg_hours?.toFixed(1)}h
                        </TableCell>
                      </TableRow>
                    ))}
                    {topAgents.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          Nenhum dado disponível
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Atividade Recente */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Atividade Recente
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Usuário</TableCell>
                  <TableCell>Ação</TableCell>
                  <TableCell>Descrição</TableCell>
                  <TableCell>Data/Hora</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentActivity.map((activity, index) => (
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
                ))}
                {recentActivity.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      Nenhuma atividade recente
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AdminDashboard;
