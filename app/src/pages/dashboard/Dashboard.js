import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Chip,
  Paper,
  Divider,
} from "@mui/material";
import {
  TrendingUp,
  Assignment,
  CheckCircle,
  Schedule,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon,
  People as PeopleIcon,
} from "@mui/icons-material";
import {
  LineChart,
  Line,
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
import reportService from "../../services/reportService";
import LoadingSpinner from "../../components/LoadingSpinner";

const Dashboard = () => {
  const {
    data: stats,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: reportService.getDashboardStats,
    retry: 1,
  });

  if (isLoading) return <LoadingSpinner />;

  const dashboardData = stats || {
    total_tickets: 0,
    open_tickets: 0,
    resolved_today: 0,
    avg_resolution_hours: 0,
  };

  // Cards de estatísticas
  const statCards = [
    {
      title: "Total Tickets",
      value: dashboardData.total_tickets,
      icon: <Assignment sx={{ fontSize: 32 }} />,
      color: "#dc2626",
      bgColor: "#fee2e2",
      trend: "+12%",
    },
    {
      title: "Tickets Abertos",
      value: dashboardData.open_tickets,
      icon: <Schedule sx={{ fontSize: 32 }} />,
      color: "#f59e0b",
      bgColor: "#fef3c7",
      trend: "+5%",
    },
    {
      title: "Resolvidos Hoje",
      value: dashboardData.resolved_today,
      icon: <CheckCircle sx={{ fontSize: 32 }} />,
      color: "#10b981",
      bgColor: "#d1fae5",
      trend: "-2%",
    },
    {
      title: "Tempo Médio (h)",
      value: dashboardData.avg_resolution_hours?.toFixed(1) || 0,
      icon: <TrendingUp sx={{ fontSize: 32 }} />,
      color: "#6366f1",
      bgColor: "#e0e7ff",
      trend: "-1.5h",
    },
  ];

  // Dados para gráficos
  const chartData = [
    { name: "Seg", tickets: 12, resolved: 8 },
    { name: "Ter", tickets: 19, resolved: 15 },
    { name: "Qua", tickets: 15, resolved: 12 },
    { name: "Qui", tickets: 22, resolved: 18 },
    { name: "Sex", tickets: 28, resolved: 24 },
    { name: "Sáb", tickets: 8, resolved: 6 },
    { name: "Dom", tickets: 5, resolved: 4 },
  ];

  const priorityData = [
    { name: "Urgente", value: 8, color: "#dc2626" },
    { name: "Alta", value: 15, color: "#f97316" },
    { name: "Média", value: 35, color: "#eab308" },
    { name: "Baixa", value: 42, color: "#10b981" },
  ];

  const statusData = [
    { name: "Aberto", value: 42, color: "#f59e0b" },
    { name: "Em Andamento", value: 28, color: "#3b82f6" },
    { name: "Resolvido", value: 86, color: "#10b981" },
  ];

  const recentTickets = [
    {
      id: "TKT-001",
      title: "Problema com email",
      priority: "Alta",
      status: "Aberto",
      date: "2024-01-15",
    },
    {
      id: "TKT-002",
      title: "Solicitação de acesso",
      priority: "Média",
      status: "Em Andamento",
      date: "2024-01-15",
    },
    {
      id: "TKT-003",
      title: "Erro no sistema",
      priority: "Urgente",
      status: "Resolvido",
      date: "2024-01-14",
    },
  ];

  const getPriorityColor = (priority) => {
    const colors = {
      Alta: "#f97316",
      Média: "#eab308",
      Baixa: "#10b981",
      Urgente: "#dc2626",
    };
    return colors[priority] || "#64748b";
  };

  const getStatusColor = (status) => {
    const colors = {
      Aberto: "#f59e0b",
      "Em Andamento": "#3b82f6",
      Resolvido: "#10b981",
      Fechado: "#64748b",
    };
    return colors[status] || "#64748b";
  };

  return (
    <Box sx={{ p: 3, maxWidth: "1400px", margin: "0 auto" }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Bem-vindo ao painel de controle do sistema de tickets
        </Typography>
      </Box>

      {/* Stats Cards - Flexbox em vez de Grid */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          mb: 4,
          "& > *": {
            flex: "1 1 200px",
            minWidth: "200px",
          },
        }}
      >
        {statCards.map((card, index) => (
          <Card key={index} sx={{ borderRadius: 3, overflow: "visible" }}>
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
                    color="textSecondary"
                    variant="body2"
                    gutterBottom
                  >
                    {card.title}
                  </Typography>
                  <Typography variant="h3" fontWeight={700}>
                    {card.value}
                  </Typography>
                  <Chip
                    label={card.trend}
                    size="small"
                    sx={{
                      mt: 1,
                      bgcolor: card.trend.startsWith("+")
                        ? "#d1fae5"
                        : "#fee2e2",
                      color: card.trend.startsWith("+") ? "#10b981" : "#dc2626",
                      fontSize: "0.7rem",
                    }}
                  />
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

      {/* Gráficos - Layout Flex 2 colunas */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {/* Gráfico de Linhas - Tickets por Dia */}
        <Box sx={{ flex: "2 1 500px" }}>
          <Card sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Tickets por Dia
              </Typography>
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="tickets"
                      stroke="#dc2626"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="resolved"
                      stroke="#10b981"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Gráfico de Pizza - Prioridades */}
        <Box sx={{ flex: "1 1 300px" }}>
          <Card sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Tickets por Prioridade
              </Typography>
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      dataKey="value"
                    >
                      {priorityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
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
        {/* Gráfico de Barras - Status */}
        <Box sx={{ flex: "1 1 400px" }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Tickets por Status
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#dc2626" radius={[8, 8, 0, 0]}>
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* SLA Performance */}
        <Box sx={{ flex: "1 1 400px" }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                SLA Performance
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ mb: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight={500}>
                      Urgente
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      85% cumprido
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={85}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: "#fee2e2",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: "#dc2626",
                        borderRadius: 4,
                      },
                    }}
                  />
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight={500}>
                      Alta
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      78% cumprido
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={78}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: "#fef3c7",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: "#f97316",
                        borderRadius: 4,
                      },
                    }}
                  />
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight={500}>
                      Média
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      92% cumprido
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={92}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: "#fef9c3",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: "#eab308",
                        borderRadius: 4,
                      },
                    }}
                  />
                </Box>
                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight={500}>
                      Baixa
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      95% cumprido
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={95}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: "#d1fae5",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: "#10b981",
                        borderRadius: 4,
                      },
                    }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Tickets Recentes */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Tickets Recentes
          </Typography>
          <Box sx={{ overflowX: "auto" }}>
            <Box
              component="table"
              sx={{ width: "100%", borderCollapse: "collapse" }}
            >
              <Box component="thead">
                <Box component="tr" sx={{ borderBottom: "2px solid #e2e8f0" }}>
                  <Box
                    component="th"
                    sx={{ textAlign: "left", p: 2, fontWeight: 600 }}
                  >
                    ID
                  </Box>
                  <Box
                    component="th"
                    sx={{ textAlign: "left", p: 2, fontWeight: 600 }}
                  >
                    Título
                  </Box>
                  <Box
                    component="th"
                    sx={{ textAlign: "left", p: 2, fontWeight: 600 }}
                  >
                    Prioridade
                  </Box>
                  <Box
                    component="th"
                    sx={{ textAlign: "left", p: 2, fontWeight: 600 }}
                  >
                    Status
                  </Box>
                  <Box
                    component="th"
                    sx={{ textAlign: "left", p: 2, fontWeight: 600 }}
                  >
                    Data
                  </Box>
                </Box>
              </Box>
              <Box component="tbody">
                {recentTickets.map((ticket, index) => (
                  <Box
                    component="tr"
                    key={ticket.id}
                    sx={{
                      borderBottom:
                        index < recentTickets.length - 1
                          ? "1px solid #e2e8f0"
                          : "none",
                      "&:hover": { bgcolor: "#f8fafc" },
                    }}
                  >
                    <Box component="td" sx={{ p: 2 }}>
                      {ticket.id}
                    </Box>
                    <Box component="td" sx={{ p: 2 }}>
                      {ticket.title}
                    </Box>
                    <Box component="td" sx={{ p: 2 }}>
                      <Chip
                        label={ticket.priority}
                        size="small"
                        sx={{
                          bgcolor: `${getPriorityColor(ticket.priority)}20`,
                          color: getPriorityColor(ticket.priority),
                        }}
                      />
                    </Box>
                    <Box component="td" sx={{ p: 2 }}>
                      <Chip
                        label={ticket.status}
                        size="small"
                        sx={{
                          bgcolor: `${getStatusColor(ticket.status)}20`,
                          color: getStatusColor(ticket.status),
                        }}
                      />
                    </Box>
                    <Box component="td" sx={{ p: 2 }}>
                      {ticket.date}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;
