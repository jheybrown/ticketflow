// pages/supervisor/SupervisorDashboard.js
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
  Menu,
  MenuItem,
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
  Analytics as AnalyticsIcon,
  SupervisorAccount as SupervisorIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import { format, subDays, subMonths, startOfMonth, endOfMonth } from "date-fns";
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
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const SupervisorDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("week");
  const [activeTab, setActiveTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState(null);

  // Buscar dados do dashboard do supervisor
  const {
    data: dashboardData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["supervisor-dashboard", timeRange],
    queryFn: async () => {
      const response = await api.get("/supervisor/dashboard", {
        params: { timeRange },
      });
      return response.data;
    },
  });

  // Buscar tickets do departamento
  const { data: ticketsData } = useQuery({
    queryKey: ["dept-tickets", timeRange],
    queryFn: async () => {
      const response = await api.get("/tickets", {
        params: {
          department_id: user?.department_id,
          limit: 50,
        },
      });
      return response.data;
    },
  });

  // Buscar performance dos agentes
  const { data: agentsPerformance } = useQuery({
    queryKey: ["agents-performance"],
    queryFn: async () => {
      const response = await api.get("/supervisor/agents-performance");
      return response.data;
    },
  });

  const tickets = ticketsData?.tickets || [];

  // Métricas do departamento
  const metrics = dashboardData?.metrics || {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    urgent: 0,
    avgResponseTime: 0,
    avgResolutionTime: 0,
    slaCompliance: 0,
    agentCount: 0,
    satisfaction: 0,
  };

  // Dados para gráfico de tendência
  const trendData = dashboardData?.trend || [];

  // Dados para gráfico de status
  const statusData = [
    { name: "Aberto", value: metrics.open, color: "#f59e0b" },
    { name: "Em Andamento", value: metrics.inProgress, color: "#3b82f6" },
    { name: "Resolvido", value: metrics.resolved, color: "#10b981" },
  ].filter((s) => s.value > 0);

  // Dados para gráfico de prioridade
  const priorityData = dashboardData?.priorityDistribution || [];

  // Agentes do departamento
  const agents = agentsPerformance || [];

  // Atividades recentes
  const recentActivities = dashboardData?.recentActivities || [];

  // Tickets recentes
  const recentTickets = tickets.slice(0, 5);

  const handleAgentMenuOpen = (event, agent) => {
    setAnchorEl(event.currentTarget);
    setSelectedAgent(agent);
  };

  const handleAgentMenuClose = () => {
    setAnchorEl(null);
    setSelectedAgent(null);
  };

  const handleViewAgentDetails = () => {
    if (selectedAgent) {
      navigate(`/supervisor/team/${selectedAgent.id}`);
    }
    handleAgentMenuClose();
  };

  if (isLoading) return <LoadingSpinner />;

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
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha("#8b5cf6", 0.1),
                  color: "#8b5cf6",
                  width: 56,
                  height: 56,
                }}
              >
                <SupervisorIcon sx={{ fontSize: 32 }} />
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
                  Painel de Supervisão -{" "}
                  {user?.department_name || "Seu Departamento"}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Chip
                icon={<TrophyIcon />}
                label={`SLA da Equipe: ${metrics.slaCompliance}%`}
                sx={{
                  bgcolor: alpha(
                    metrics.slaCompliance >= 90 ? "#10b981" : "#f59e0b",
                    0.1,
                  ),
                  color: metrics.slaCompliance >= 90 ? "#10b981" : "#f59e0b",
                }}
              />
              <Chip
                icon={<StarIcon />}
                label={`Satisfação: ${metrics.satisfaction.toFixed(1)} ★`}
                sx={{ bgcolor: alpha("#f59e0b", 0.1), color: "#f59e0b" }}
              />
              <Chip
                icon={<TeamIcon />}
                label={`${metrics.agentCount} Agentes`}
                sx={{ bgcolor: alpha("#3b82f6", 0.1), color: "#3b82f6" }}
              />
            </Box>
          </Box>
        </Paper>

        {/* Cards de Métricas da Equipe */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          <Zoom in style={{ transitionDelay: "0ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 170 }}>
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
                        Total Tickets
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

          <Zoom in style={{ transitionDelay: "50ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 170 }}>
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
                        Em Aberto
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#f59e0b" }}
                      >
                        {metrics.open + metrics.inProgress}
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

          <Zoom in style={{ transitionDelay: "100ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 170 }}>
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
                        Resolvidos (Mês)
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

          <Zoom in style={{ transitionDelay: "150ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 170 }}>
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

          <Zoom in style={{ transitionDelay: "200ms" }}>
            <Box sx={{ flex: "1 1 180px", minWidth: 170 }}>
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
                        SLA da Equipe
                      </Typography>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ color: "#06b6d4" }}
                      >
                        {metrics.slaCompliance}%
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
                    value={metrics.slaCompliance}
                    sx={{
                      mt: 1.5,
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
                Tendência de Atendimento do Departamento
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trendData}>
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

          {/* Distribuição por Status */}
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

          {/* Distribuição por Prioridade */}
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
                      <Bar dataKey="count" fill="#dc2626" radius={[0, 8, 8, 0]}>
                        {priorityData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Box textAlign="center" py={4}>
                  <Typography color="textSecondary">Sem dados</Typography>
                </Box>
              )}
            </Paper>
          </Box>
        </Box>

        {/* Performance dos Agentes */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            overflow: "hidden",
            mb: 3,
          }}
        >
          <Box
            sx={{
              p: 2.5,
              bgcolor: "#f8fafc",
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155" }}>
              <AnalyticsIcon sx={{ mr: 1, verticalAlign: "middle" }} />
              Performance da Equipe
            </Typography>
            <Button
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate("/supervisor/team")}
            >
              Ver todos
            </Button>
          </Box>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: "#f8fafc" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Agente</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Resolvidos</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Em Andamento</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Tempo Médio</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>SLA</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Satisfação</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>
                    Ações
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {agents.map((agent) => (
                  <TableRow key={agent.id} hover>
                    <TableCell>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                      >
                        <Avatar
                          sx={{
                            width: 36,
                            height: 36,
                            bgcolor: alpha("#8b5cf6", 0.1),
                            color: "#8b5cf6",
                          }}
                        >
                          {agent.name?.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {agent.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#94a3b8" }}
                          >
                            {agent.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={agent.resolved || 0}
                        size="small"
                        sx={{
                          bgcolor: alpha("#10b981", 0.1),
                          color: "#10b981",
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={agent.inProgress || 0}
                        size="small"
                        sx={{
                          bgcolor: alpha("#f59e0b", 0.1),
                          color: "#f59e0b",
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {(agent.avgResolution || 0).toFixed(1)}h
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <LinearProgress
                          variant="determinate"
                          value={agent.slaCompliance || 0}
                          sx={{
                            width: 60,
                            height: 6,
                            borderRadius: 3,
                            bgcolor: alpha("#e2e8f0", 0.5),
                          }}
                        />
                        <Typography variant="caption" fontWeight={500}>
                          {agent.slaCompliance || 0}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Rating
                        value={agent.satisfaction || 0}
                        readOnly
                        size="small"
                        precision={0.5}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/supervisor/team/${agent.id}`)}
                        sx={{ color: "#64748b" }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {agents.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography sx={{ color: "#94a3b8" }}>
                        Nenhum agente encontrado
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Tickets Recentes e Atividades */}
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
              label="Tickets Recentes"
              icon={<TicketIcon />}
              iconPosition="start"
            />
            <Tab
              label="Atividades da Equipe"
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
                      <TableHead sx={{ bgcolor: "#f8fafc" }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600 }}>Ticket</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Título</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            Prioridade
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Agente</TableCell>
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
                              {ticket.assigned_to_name || "Não atribuído"}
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
                              <Tooltip title="Visualizar">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    navigate(`/tickets/${ticket.id}`)
                                  }
                                  sx={{ color: "#dc2626" }}
                                >
                                  <ViewIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  {tickets.length > 5 && (
                    <Box display="flex" justifyContent="center" mt={3}>
                      <Button
                        variant="outlined"
                        endIcon={<ArrowForwardIcon />}
                        onClick={() => navigate("/supervisor/tickets")}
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
                    Nenhum ticket encontrado
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* Atividades da Equipe */}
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
                              bgcolor: alpha("#8b5cf6", 0.1),
                              color: "#8b5cf6",
                            }}
                          >
                            <PersonIcon />
                          </Avatar>
                          <Box flex={1}>
                            <Typography variant="body2" fontWeight={500}>
                              {activity.user_name} • {activity.action}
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
                            </Box>
                          </Box>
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

export default SupervisorDashboard;
