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
  Button,
  Avatar,
  Chip,
  LinearProgress,
} from "@mui/material";
import {
  People as PeopleIcon,
  Assignment as TicketIcon,
  CheckCircle as ResolvedIcon,
  TrendingUp as TrendingIcon,
  Speed as SpeedIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["supervisor-dashboard"],
    queryFn: async () => {
      const response = await api.get("/supervisor/dashboard");
      return response.data;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  const metrics = dashboardData?.metrics || {};
  const teamPerformance = dashboardData?.team_performance || [];
  const slaAlerts = dashboardData?.sla_alerts || [];

  const statCards = [
    {
      title: "Equipe",
      value: metrics.total_agents || 0,
      icon: <PeopleIcon sx={{ fontSize: 32 }} />,
      color: "#3b82f6",
      bgColor: "#dbeafe",
      subtitle: `${metrics.active_agents || 0} ativos`,
    },
    {
      title: "Tickets Abertos",
      value: metrics.open_tickets || 0,
      icon: <TicketIcon sx={{ fontSize: 32 }} />,
      color: "#f59e0b",
      bgColor: "#fef3c7",
      subtitle: `${metrics.unassigned || 0} não atribuídos`,
    },
    {
      title: "Resolvidos (mês)",
      value: metrics.resolved_month || 0,
      icon: <ResolvedIcon sx={{ fontSize: 32 }} />,
      color: "#10b981",
      bgColor: "#d1fae5",
      subtitle: `média ${metrics.avg_daily_resolved || 0}/dia`,
    },
    {
      title: "SLA Geral",
      value: `${metrics.sla_compliance || 0}%`,
      icon: <TrendingIcon sx={{ fontSize: 32 }} />,
      color: "#8b5cf6",
      bgColor: "#ede9fe",
      subtitle: `${metrics.sla_breached || 0} violações`,
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Painel do Supervisor
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4}>
        Olá, {user?.name}! Visão geral da equipe e métricas do departamento
      </Typography>

      {/* Stats Cards */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {statCards.map((card, index) => (
          <Card key={index} sx={{ flex: "1 1 220px", borderRadius: 3 }}>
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
                  }}
                >
                  {React.cloneElement(card.icon, { sx: { color: card.color } })}
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Performance da Equipe */}
      <Paper sx={{ borderRadius: 3, p: 3, mb: 4 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Performance da Equipe
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell>Agente</TableCell>
                <TableCell align="center">Atendidos</TableCell>
                <TableCell align="center">Resolvidos</TableCell>
                <TableCell align="center">Tempo Médio</TableCell>
                <TableCell align="center">SLA</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {teamPerformance.map((agent) => (
                <TableRow key={agent.id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Avatar
                        sx={{ width: 32, height: 32, bgcolor: "#dc2626" }}
                      >
                        {agent.name?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography fontWeight={500}>{agent.name}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {agent.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="center">{agent.total_tickets}</TableCell>
                  <TableCell align="center">{agent.resolved}</TableCell>
                  <TableCell align="center">{agent.avg_time}h</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={`${agent.sla_compliance}%`}
                      size="small"
                      sx={{
                        bgcolor:
                          agent.sla_compliance >= 90
                            ? "#d1fae5"
                            : agent.sla_compliance >= 70
                              ? "#fef3c7"
                              : "#fee2e2",
                        color:
                          agent.sla_compliance >= 90
                            ? "#10b981"
                            : agent.sla_compliance >= 70
                              ? "#f59e0b"
                              : "#dc2626",
                      }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <StatusBadge
                      status={agent.status}
                      type="status"
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      onClick={() => navigate(`/tickets?agent=${agent.id}`)}
                    >
                      Ver Tickets
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {teamPerformance.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    Nenhum agente encontrado
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Alertas SLA */}
      {slaAlerts.length > 0 && (
        <Paper sx={{ borderRadius: 3, p: 3, mb: 4, bgcolor: "#fef3c7" }}>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <WarningIcon sx={{ color: "#f59e0b" }} />
            <Typography variant="h6" fontWeight={600}>
              Alertas de SLA - Tickets Próximos do Vencimento
            </Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {slaAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      <Typography fontWeight={500}>
                        {alert.ticket_number}
                      </Typography>
                    </TableCell>
                    <TableCell>{alert.title}</TableCell>
                    <TableCell>
                      <StatusBadge status={alert.priority} type="priority" />
                    </TableCell>
                    <TableCell>
                      {alert.assigned_to_name || "Não atribuído"}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`Vence em ${alert.hours_remaining}h`}
                        size="small"
                        sx={{ bgcolor: "#fee2e2", color: "#dc2626" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => navigate(`/tickets/${alert.id}`)}
                        sx={{ bgcolor: "#dc2626" }}
                      >
                        Atender
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Ações Rápidas */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
        <Button
          variant="contained"
          onClick={() => navigate("/reports")}
          sx={{ bgcolor: "#3b82f6", "&:hover": { bgcolor: "#2563eb" } }}
        >
          Ver Relatórios Detalhados
        </Button>
        <Button
          variant="outlined"
          onClick={() => navigate("/team")}
          sx={{ borderColor: "#10b981", color: "#10b981" }}
        >
          Gerenciar Equipe
        </Button>
        <Button
          variant="outlined"
          onClick={() => navigate("/admin/sla")}
          sx={{ borderColor: "#f59e0b", color: "#f59e0b" }}
        >
          Configurar Políticas SLA
        </Button>
        <Button
          variant="outlined"
          onClick={() => navigate("/analytics")}
          sx={{ borderColor: "#8b5cf6", color: "#8b5cf6" }}
        >
          Analytics Avançado
        </Button>
      </Box>
    </Box>
  );
};

export default SupervisorDashboard;
