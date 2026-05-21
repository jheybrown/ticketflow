// pages/user/UserDashboard.js - Versão Expandida (Full Width)
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Button,
  IconButton,
  Chip,
  Avatar,
  LinearProgress,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  useTheme,
  alpha,
  Fade,
  Zoom,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Assignment as TicketIcon,
  CheckCircle as ResolvedIcon,
  AccessTime as PendingIcon,
  Warning as UrgentIcon,
  ArrowForward as ArrowForwardIcon,
  Refresh as RefreshIcon,
  Speed as SpeedIcon,
  ChatBubble as ChatIcon,
  Visibility as ViewIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon,
  Legend as LegendIcon,
} from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import { useThemeContext } from "../../context/ThemeContext";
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
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Legend,
  ComposedChart,
} from "recharts";
import { format, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import ticketService from "../../services/ticketService";
import reportService from "../../services/reportService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const UserDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { mode } = useThemeContext();
  const [activeTab, setActiveTab] = useState(0);

  // Buscar tickets do usuário
  const {
    data: ticketsData,
    isLoading: ticketsLoading,
    refetch,
  } = useQuery({
    queryKey: ["user-tickets"],
    queryFn: async () => {
      const response = await ticketService.getTickets({ limit: 100 });
      return response;
    },
  });

  // Buscar estatísticas do dashboard
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["user-dashboard-stats"],
    queryFn: () => reportService.getDashboardStats(),
  });

  const tickets = ticketsData?.tickets || [];
  const totalTickets = ticketsData?.total || 0;

  // Métricas calculadas
  const metrics = {
    total: totalTickets,
    open: tickets.filter(
      (t) => t.status === "open" || t.status === "in_progress",
    ).length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    urgent: tickets.filter(
      (t) => t.priority === "urgent" && t.status !== "resolved",
    ).length,
    avgResolution:
      tickets.filter((t) => t.resolved_at).length > 0
        ? Math.round(
            tickets
              .filter((t) => t.resolved_at)
              .reduce((acc, t) => {
                const resolutionTime =
                  (new Date(t.resolved_at) - new Date(t.created_at)) /
                  (1000 * 60 * 60);
                return acc + resolutionTime;
              }, 0) / tickets.filter((t) => t.resolved_at).length,
          )
        : 0,
  };

  // Dados para gráfico de tendência
  const getTrendData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dayTickets = tickets.filter(
        (t) =>
          format(new Date(t.created_at), "yyyy-MM-dd") ===
          format(date, "yyyy-MM-dd"),
      );
      const resolvedDay = tickets.filter(
        (t) =>
          t.resolved_at &&
          format(new Date(t.resolved_at), "yyyy-MM-dd") ===
            format(date, "yyyy-MM-dd"),
      );
      return {
        date: format(date, "dd/MM"),
        created: dayTickets.length,
        resolved: resolvedDay.length,
      };
    });
    return last7Days;
  };

  // Dados para gráfico de status
  const statusData = [
    { name: "Abertos", value: metrics.open, color: "#f59e0b" },
    { name: "Resolvidos", value: metrics.resolved, color: "#10b981" },
    {
      name: "Outros",
      value: metrics.total - metrics.open - metrics.resolved,
      color: "#64748b",
    },
  ].filter((s) => s.value > 0);

  // Dados para gráfico de prioridade
  const priorityData = [
    {
      name: "Urgente",
      value: tickets.filter((t) => t.priority === "urgent").length,
      color: "#dc2626",
    },
    {
      name: "Alta",
      value: tickets.filter((t) => t.priority === "high").length,
      color: "#f97316",
    },
    {
      name: "Média",
      value: tickets.filter((t) => t.priority === "medium").length,
      color: "#eab308",
    },
    {
      name: "Baixa",
      value: tickets.filter((t) => t.priority === "low").length,
      color: "#10b981",
    },
  ].filter((p) => p.value > 0);

  // Tickets recentes
  const recentTickets = tickets.slice(0, 8);

  // Atividades recentes
  const recentActivities = tickets
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6)
    .map((ticket) => ({
      id: ticket.id,
      action: "Criou um ticket",
      description: ticket.title,
      date: ticket.created_at,
      status: ticket.status,
      ticket_number: ticket.ticket_number,
    }));

  // SLA Compliance
  const slaCompliance =
    tickets.filter((t) => t.resolved_at).length > 0
      ? Math.round(
          (tickets.filter(
            (t) =>
              t.resolved_at &&
              new Date(t.resolved_at) <= new Date(t.sla_resolution_deadline),
          ).length /
            tickets.filter((t) => t.resolved_at).length) *
            100,
        )
      : 0;

  if (ticketsLoading || statsLoading) return <LoadingSpinner />;

  return (
    <Fade in timeout={500}>
      <Box sx={{ width: "100%", p: { xs: 2, md: 3 } }}>
        {/* Header com Saudação - Full Width */}

        <Paper
          elevation={0}
          sx={{
            width: "100%",
            p: 3,
            mb: 3,
            borderRadius: 2,
            bgcolor: "#ffffff",
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                gutterBottom
                sx={{ color: "#334155" }}
              >
                Olá, {user?.name?.split(" ")[0]}! 👋
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b" }}>
                Bem-vindo ao seu painel de tickets. Aqui você pode acompanhar
                todas as suas solicitações.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/tickets/create")}
              sx={{
                bgcolor: "#dc2626",
                "&:hover": { bgcolor: "#b91c1c" },
                px: 4,
                py: 1.2,
                borderRadius: 2,
                fontSize: "1rem",
              }}
            >
              Novo Ticket
            </Button>
          </Box>
        </Paper>

        {/* Cards de Métricas - Grid 100% */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          {/* Total Tickets */}
          <Zoom in style={{ transitionDelay: "0ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 180 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Total de Tickets
                      </Typography>
                      <Typography variant="h3" fontWeight={800}>
                        {metrics.total}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <TicketIcon sx={{ color: theme.palette.primary.main }} />
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Zoom>

          {/* Tickets Abertos */}
          <Zoom in style={{ transitionDelay: "50ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 180 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Em Andamento
                      </Typography>
                      <Typography variant="h3" fontWeight={800} color="#f59e0b">
                        {metrics.open}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#f59e0b", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <PendingIcon sx={{ color: "#f59e0b" }} />
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Zoom>

          {/* Tickets Resolvidos */}
          <Zoom in style={{ transitionDelay: "100ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 180 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Resolvidos
                      </Typography>
                      <Typography variant="h3" fontWeight={800} color="#10b981">
                        {metrics.resolved}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#10b981", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <ResolvedIcon sx={{ color: "#10b981" }} />
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Zoom>

          {/* Tickets Urgentes */}
          <Zoom in style={{ transitionDelay: "150ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 180 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Urgentes
                      </Typography>
                      <Typography variant="h3" fontWeight={800} color="#dc2626">
                        {metrics.urgent}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#dc2626", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <UrgentIcon sx={{ color: "#dc2626" }} />
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Zoom>

          {/* Tempo Médio */}
          <Zoom in style={{ transitionDelay: "200ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 180 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Tempo Médio
                      </Typography>
                      <Typography variant="h3" fontWeight={800} color="#8b5cf6">
                        {metrics.avgResolution}h
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#8b5cf6", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <SpeedIcon sx={{ color: "#8b5cf6" }} />
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Zoom>

          {/* SLA Compliance */}
          <Zoom in style={{ transitionDelay: "250ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 180 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1}
                  >
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        SLA Cumprido
                      </Typography>
                      <Typography variant="h3" fontWeight={800} color="#06b6d4">
                        {slaCompliance}%
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#06b6d4", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <TrendingUpIcon sx={{ color: "#06b6d4" }} />
                    </Avatar>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={slaCompliance}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: alpha("#06b6d4", 0.2),
                    }}
                  />
                </CardContent>
              </Card>
            </Box>
          </Zoom>
        </Box>

        {/* Gráficos - Layout Expandido */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          {/* Gráfico de Tendência - Maior */}
          <Box sx={{ flex: "3 1 500px", minWidth: 400 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                height: "100%",
              }}
            >
              <Typography variant="h6" fontWeight={700} mb={2}>
                <TimelineIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                Tendência de Tickets (Últimos 7 dias)
              </Typography>
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={getTrendData()}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={alpha(theme.palette.divider, 0.5)}
                    />
                    <XAxis
                      dataKey="date"
                      stroke={theme.palette.text.secondary}
                    />
                    <YAxis stroke={theme.palette.text.secondary} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 8,
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="created"
                      fill={alpha(theme.palette.primary.main, 0.8)}
                      name="Criados"
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      type="monotone"
                      dataKey="resolved"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Resolvidos"
                      dot={{ fill: "#10b981", r: 4 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Box>

          {/* Gráfico de Status */}
          <Box sx={{ flex: "1 1 250px", minWidth: 250 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                height: "100%",
              }}
            >
              <Typography variant="h6" fontWeight={700} mb={2}>
                Status dos Tickets
              </Typography>
              {statusData.length > 0 ? (
                <Box sx={{ height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                        outerRadius={80}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Box textAlign="center" py={4}>
                  <Typography color="text.secondary">Sem dados</Typography>
                </Box>
              )}
            </Paper>
          </Box>

          {/* Gráfico de Prioridade */}
          <Box sx={{ flex: "1 1 250px", minWidth: 250 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                height: "100%",
              }}
            >
              <Typography variant="h6" fontWeight={700} mb={2}>
                Prioridade dos Tickets
              </Typography>
              {priorityData.length > 0 ? (
                <Box sx={{ height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priorityData} layout="vertical">
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={alpha(theme.palette.divider, 0.5)}
                      />
                      <XAxis
                        type="number"
                        stroke={theme.palette.text.secondary}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        stroke={theme.palette.text.secondary}
                        width={60}
                      />
                      <RechartsTooltip />
                      <Bar dataKey="value" fill="#dc2626" radius={[0, 8, 8, 0]}>
                        {priorityData.map((entry) => (
                          <Cell fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Box textAlign="center" py={4}>
                  <Typography color="text.secondary">Sem dados</Typography>
                </Box>
              )}
            </Paper>
          </Box>
        </Box>

        {/* Tabela de Tickets Recentes e Atividades - Layout Expandido */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            overflow: "hidden",
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(e, v) => setActiveTab(v)}
            sx={{
              px: 2,
              pt: 1,
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}
          >
            <Tab
              label="Tickets Recentes"
              icon={<TicketIcon />}
              iconPosition="start"
            />
            <Tab
              label="Atividades Recentes"
              icon={<ChatIcon />}
              iconPosition="start"
            />
          </Tabs>

          {/* Tickets Recentes */}
          {activeTab === 0 && (
            <Box sx={{ p: 2.5 }}>
              {recentTickets.length > 0 ? (
                <>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow
                          sx={{ bgcolor: alpha(theme.palette.grey[500], 0.05) }}
                        >
                          <TableCell sx={{ fontWeight: 600 }}>Ticket</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Título</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            Prioridade
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Data</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 600 }}>
                            Ações
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {recentTickets.map((ticket) => (
                          <TableRow key={ticket.id} hover>
                            <TableCell>
                              <Typography fontWeight={500}>
                                {ticket.ticket_number}
                              </Typography>
                            </TableCell>
                            <TableCell>{ticket.title}</TableCell>
                            <TableCell>
                              <StatusBadge
                                status={ticket.status}
                                type="status"
                              />
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                status={ticket.priority}
                                type="priority"
                              />
                            </TableCell>
                            <TableCell>
                              {format(
                                new Date(ticket.created_at),
                                "dd/MM/yy HH:mm",
                                { locale: ptBR },
                              )}
                            </TableCell>
                            <TableCell align="center">
                              <Tooltip title="Visualizar">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    navigate(`/tickets/${ticket.id}`)
                                  }
                                  sx={{ color: theme.palette.primary.main }}
                                >
                                  <ViewIcon />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  {tickets.length > 8 && (
                    <Box display="flex" justifyContent="center" mt={3}>
                      <Button
                        variant="outlined"
                        endIcon={<ArrowForwardIcon />}
                        onClick={() => navigate("/tickets")}
                      >
                        Ver todos os tickets
                      </Button>
                    </Box>
                  )}
                </>
              ) : (
                <Box textAlign="center" py={6}>
                  <TicketIcon
                    sx={{
                      fontSize: 64,
                      color: alpha(theme.palette.text.secondary, 0.3),
                      mb: 2,
                    }}
                  />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Nenhum ticket encontrado
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={3}>
                    Você ainda não possui tickets. Crie seu primeiro ticket
                    agora!
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate("/tickets/create")}
                    sx={{ bgcolor: "#dc2626" }}
                  >
                    Criar Primeiro Ticket
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {/* Atividades Recentes */}
          {activeTab === 1 && (
            <Box sx={{ p: 2.5 }}>
              {recentActivities.length > 0 ? (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                  {recentActivities.map((activity, index) => (
                    <Fade in key={activity.id} timeout={index * 100}>
                      <Paper
                        elevation={0}
                        sx={{
                          flex: "1 1 calc(33.333% - 16px)",
                          minWidth: 280,
                          p: 2,
                          borderRadius: 2,
                          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        }}
                      >
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar
                            sx={{
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main,
                            }}
                          >
                            <ChatIcon />
                          </Avatar>
                          <Box flex={1}>
                            <Typography variant="body2" fontWeight={500}>
                              {activity.action}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              noWrap
                            >
                              {activity.description}
                            </Typography>
                            <Box display="flex" gap={1} mt={1}>
                              <Chip
                                label={activity.ticket_number}
                                size="small"
                                variant="outlined"
                              />
                              <Chip
                                label={format(
                                  new Date(activity.date),
                                  "dd/MM/yy HH:mm",
                                )}
                                size="small"
                                variant="outlined"
                              />
                            </Box>
                          </Box>
                          <Button
                            size="small"
                            variant="text"
                            onClick={() => navigate(`/tickets/${activity.id}`)}
                          >
                            Ver
                          </Button>
                        </Box>
                      </Paper>
                    </Fade>
                  ))}
                </Box>
              ) : (
                <Box textAlign="center" py={6}>
                  <ChatIcon
                    sx={{
                      fontSize: 64,
                      color: alpha(theme.palette.text.secondary, 0.3),
                      mb: 2,
                    }}
                  />
                  <Typography variant="h6" color="text.secondary">
                    Nenhuma atividade recente
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Paper>

        {/* Botão Atualizar */}
        <Box display="flex" justifyContent="center" mt={3}>
          <Button
            variant="text"
            startIcon={<RefreshIcon />}
            onClick={() => refetch()}
            sx={{ color: "text.secondary" }}
          >
            Atualizar Dados
          </Button>
        </Box>
      </Box>
    </Fade>
  );
};

export default UserDashboard;
