// pages/agent/AgentDashboard.js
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
  Rating,
  Badge,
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
  Person as PersonIcon,
  Star as StarIcon,
  Schedule as ScheduleIcon,
  EmojiEvents as TrophyIcon,
  Groups as TeamIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import { format, subDays, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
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
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  ComposedChart,
} from "recharts";
import ticketService from "../../services/ticketService";
import reportService from "../../services/reportService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const AgentDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("week");
  const [activeTab, setActiveTab] = useState(0);

  // Buscar tickets do agente
  const {
    data: ticketsData,
    isLoading: ticketsLoading,
    refetch,
  } = useQuery({
    queryKey: ["agent-tickets", user?.id],
    queryFn: async () => {
      const response = await ticketService.getTickets({
        limit: 100,
        assigned_to: user?.id,
      });
      return response;
    },
  });

  // Buscar estatísticas do dashboard
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["agent-dashboard-stats", user?.id],
    queryFn: () => reportService.getDashboardStats(),
  });

  // Buscar performance do agente
  const { data: performance, isLoading: perfLoading } = useQuery({
    queryKey: ["agent-performance", user?.id],
    queryFn: () => reportService.getAgentDetailPerformance(user?.id),
  });

  const tickets = ticketsData?.tickets || [];
  const totalTickets = ticketsData?.total || 0;

  // Métricas do agente
  const metrics = {
    total: totalTickets,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    urgent: tickets.filter(
      (t) => t.priority === "urgent" && t.status !== "resolved",
    ).length,
    high: tickets.filter(
      (t) => t.priority === "high" && t.status !== "resolved",
    ).length,
    avgResponseTime:
      tickets
        .filter((t) => t.first_response_at)
        .reduce((acc, t) => {
          const responseTime =
            (new Date(t.first_response_at) - new Date(t.created_at)) /
            (1000 * 60 * 60);
          return acc + responseTime;
        }, 0) / (tickets.filter((t) => t.first_response_at).length || 1),
    avgResolutionTime:
      tickets
        .filter((t) => t.resolved_at)
        .reduce((acc, t) => {
          const resolutionTime =
            (new Date(t.resolved_at) - new Date(t.created_at)) /
            (1000 * 60 * 60);
          return acc + resolutionTime;
        }, 0) / (tickets.filter((t) => t.resolved_at).length || 1),
    satisfaction: 4.6, // Mock - viria da API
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
    { name: "Aberto", value: metrics.open, color: "#f59e0b" },
    { name: "Em Andamento", value: metrics.inProgress, color: "#3b82f6" },
    { name: "Resolvido", value: metrics.resolved, color: "#10b981" },
  ].filter((s) => s.value > 0);

  // Dados para gráfico de prioridade
  const priorityData = [
    { name: "Urgente", value: metrics.urgent, color: "#dc2626" },
    { name: "Alta", value: metrics.high, color: "#f97316" },
    {
      name: "Média",
      value: tickets.filter(
        (t) => t.priority === "medium" && t.status !== "resolved",
      ).length,
      color: "#eab308",
    },
    {
      name: "Baixa",
      value: tickets.filter(
        (t) => t.priority === "low" && t.status !== "resolved",
      ).length,
      color: "#10b981",
    },
  ].filter((p) => p.value > 0);

  // Tickets recentes
  const recentTickets = tickets.slice(0, 6);

  // Atividades recentes
  const recentActivities = tickets
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)
    .map((ticket) => ({
      id: ticket.id,
      action:
        ticket.status === "resolved" ? "Resolveu ticket" : "Atualizou ticket",
      description: ticket.title,
      date: ticket.updated_at,
      status: ticket.status,
      ticket_number: ticket.ticket_number,
    }));

  // SLA Compliance do agente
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

  if (ticketsLoading || statsLoading || perfLoading) return <LoadingSpinner />;

  return (
    <Fade in timeout={500}>
      <Box sx={{ width: "100%", p: { xs: 2, md: 3 } }}>
        {/* Header com Saudação */}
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
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha("#10b981", 0.1),
                  color: "#10b981",
                  width: 56,
                  height: 56,
                }}
              >
                <PersonIcon sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  sx={{ color: "#334155" }}
                >
                  Olá, {user?.name?.split(" ")[0]}! 👋
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b" }}>
                  Bem-vindo ao seu painel de atendimento. Aqui você acompanha
                  seus tickets e performance.
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Chip
                icon={<TrophyIcon />}
                label={`SLA: ${slaCompliance}%`}
                sx={{
                  bgcolor: alpha(
                    slaCompliance >= 90 ? "#10b981" : "#f59e0b",
                    0.1,
                  ),
                  color: slaCompliance >= 90 ? "#10b981" : "#f59e0b",
                }}
              />
              <Chip
                icon={<StarIcon />}
                label={`Satisfação: ${metrics.satisfaction.toFixed(1)} ★`}
                sx={{ bgcolor: alpha("#f59e0b", 0.1), color: "#f59e0b" }}
              />
            </Box>
          </Box>
        </Paper>

        {/* Cards de Métricas do Agente */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          {/* Total Tickets */}
          <Zoom in style={{ transitionDelay: "0ms" }}>
            <Box sx={{ flex: "1 1 160px", minWidth: 160 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                }}
              >
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Total Atendidos
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#334155" }}
                      >
                        {metrics.total}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#64748b", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <TicketIcon sx={{ color: "#64748b" }} />
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Zoom>

          {/* Em Andamento */}
          <Zoom in style={{ transitionDelay: "50ms" }}>
            <Box sx={{ flex: "1 1 160px", minWidth: 160 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                }}
              >
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Em Andamento
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#3b82f6" }}
                      >
                        {metrics.inProgress}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#3b82f6", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <PendingIcon sx={{ color: "#3b82f6" }} />
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Zoom>

          {/* Resolvidos */}
          <Zoom in style={{ transitionDelay: "100ms" }}>
            <Box sx={{ flex: "1 1 160px", minWidth: 160 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                }}
              >
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Resolvidos
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#10b981" }}
                      >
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
            <Box sx={{ flex: "1 1 160px", minWidth: 160 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                }}
              >
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Urgentes
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#dc2626" }}
                      >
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

          {/* Tempo Médio de Resposta */}
          <Zoom in style={{ transitionDelay: "200ms" }}>
            <Box sx={{ flex: "1 1 160px", minWidth: 160 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                }}
              >
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Tempo Médio Resposta
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#8b5cf6" }}
                      >
                        {metrics.avgResponseTime.toFixed(1)}h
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

          {/* Satisfação */}
          <Zoom in style={{ transitionDelay: "250ms" }}>
            <Box sx={{ flex: "1 1 160px", minWidth: 160 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                }}
              >
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Satisfação
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#f59e0b" }}
                      >
                        {metrics.satisfaction.toFixed(1)}
                      </Typography>
                    </Box>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#f59e0b", 0.1),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <StarIcon sx={{ color: "#f59e0b" }} />
                    </Avatar>
                  </Box>
                  <Rating
                    value={metrics.satisfaction}
                    readOnly
                    size="small"
                    sx={{ mt: 1 }}
                  />
                </CardContent>
              </Card>
            </Box>
          </Zoom>
        </Box>

        {/* Gráficos */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          {/* Tendência de Atendimento */}
          <Box sx={{ flex: "2 1 450px", minWidth: 350 }}>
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
                <TimelineIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                Tendência de Atendimento
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={getTrendData()}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={alpha("#e2e8f0", 0.5)}
                    />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                        borderRadius: 8,
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="created"
                      fill={alpha("#dc2626", 0.7)}
                      name="Recebidos"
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

          {/* Status dos Tickets */}
          <Box sx={{ flex: "1 1 280px", minWidth: 250 }}>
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
                Status dos Tickets
              </Typography>
              {statusData.length > 0 ? (
                <Box sx={{ height: 260 }}>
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
                  <Typography color="textSecondary">Sem dados</Typography>
                </Box>
              )}
            </Paper>
          </Box>

          {/* Prioridades Pendentes */}
          <Box sx={{ flex: "1 1 280px", minWidth: 250 }}>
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
                Prioridades Pendentes
              </Typography>
              {priorityData.length > 0 ? (
                <Box sx={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priorityData} layout="vertical">
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={alpha("#e2e8f0", 0.5)}
                      />
                      <XAxis type="number" stroke="#94a3b8" />
                      <YAxis
                        type="category"
                        dataKey="name"
                        stroke="#94a3b8"
                        width={60}
                      />
                      <RechartsTooltip />
                      <Bar dataKey="value" fill="#dc2626" radius={[0, 8, 8, 0]}>
                        {priorityData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Box textAlign="center" py={4}>
                  <Typography color="textSecondary">
                    Nenhum ticket pendente
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        </Box>

        {/* Tickets em Andamento e Atividades */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            overflow: "hidden",
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(e, v) => setActiveTab(v)}
            sx={{
              px: 2,
              pt: 1,
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Tab
              label="Tickets em Andamento"
              icon={<TicketIcon />}
              iconPosition="start"
            />
            <Tab
              label="Atividades Recentes"
              icon={<ChatIcon />}
              iconPosition="start"
            />
          </Tabs>

          {/* Tickets em Andamento */}
          {activeTab === 0 && (
            <Box sx={{ p: 2.5 }}>
              {recentTickets.filter((t) => t.status !== "resolved").length >
              0 ? (
                <>
                  <TableContainer>
                    <Table>
                      <TableHead sx={{ bgcolor: "#f8fafc" }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600 }}>Ticket</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Título</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            Prioridade
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            Solicitante
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Data</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 600 }}>
                            Ações
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {recentTickets
                          .filter((t) => t.status !== "resolved")
                          .map((ticket) => (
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
                              <TableCell>{ticket.created_by_name}</TableCell>
                              <TableCell>
                                {format(
                                  new Date(ticket.created_at),
                                  "dd/MM/yy HH:mm",
                                  { locale: ptBR },
                                )}
                              </TableCell>
                              <TableCell align="center">
                                <Tooltip title="Atender">
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      navigate(`/tickets/${ticket.id}`)
                                    }
                                    sx={{ color: "#dc2626" }}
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
                  {tickets.filter((t) => t.status !== "resolved").length >
                    6 && (
                    <Box display="flex" justifyContent="center" mt={3}>
                      <Button
                        variant="outlined"
                        endIcon={<ArrowForwardIcon />}
                        onClick={() => navigate("/agent/tickets")}
                      >
                        Ver todos os tickets
                      </Button>
                    </Box>
                  )}
                </>
              ) : (
                <Box textAlign="center" py={6}>
                  <TicketIcon
                    sx={{ fontSize: 64, color: alpha("#64748b", 0.3), mb: 2 }}
                  />
                  <Typography variant="h6" color="textSecondary">
                    Nenhum ticket em andamento
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Ótimo trabalho! Todos os tickets foram atendidos.
                  </Typography>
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
                          border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                        }}
                      >
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar
                            sx={{
                              bgcolor: alpha("#dc2626", 0.1),
                              color: "#dc2626",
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
                              color="textSecondary"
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
                              {activity.status === "resolved" && (
                                <Chip
                                  label="Resolvido"
                                  size="small"
                                  sx={{
                                    bgcolor: alpha("#10b981", 0.1),
                                    color: "#10b981",
                                  }}
                                />
                              )}
                            </Box>
                          </Box>
                          <Button
                            size="small"
                            variant="text"
                            onClick={() => navigate(`/tickets/${activity.id}`)}
                            sx={{ color: "#dc2626" }}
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
                    sx={{ fontSize: 64, color: alpha("#64748b", 0.3), mb: 2 }}
                  />
                  <Typography variant="h6" color="textSecondary">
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
            sx={{ color: "#64748b" }}
          >
            Atualizar Dados
          </Button>
        </Box>
      </Box>
    </Fade>
  );
};

export default AgentDashboard;
