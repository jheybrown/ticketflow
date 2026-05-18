import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  LinearProgress,
  Avatar,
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
import reportService from "../../services/reportService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: metrics, isLoading } = useQuery({
    queryKey: ["supervisor-metrics"],
    queryFn: async () => {
      const [deptMetrics, teamPerformance, slaAlerts] = await Promise.all([
        reportService.getDepartmentMetrics(),
        reportService.getTeamPerformance(),
        reportService.getSLAPerformance(),
      ]);
      return { deptMetrics, teamPerformance, slaAlerts };
    },
  });

  if (isLoading) return <LoadingSpinner />;

  const statCards = [
    {
      title: "Equipe",
      value: metrics?.teamPerformance?.total_agents || 0,
      icon: <PeopleIcon sx={{ fontSize: 32 }} />,
      color: "#3b82f6",
      bgColor: "#dbeafe",
    },
    {
      title: "Tickets Abertos",
      value: metrics?.deptMetrics?.open_tickets || 0,
      icon: <TicketIcon sx={{ fontSize: 32 }} />,
      color: "#f59e0b",
      bgColor: "#fef3c7",
    },
    {
      title: "Resolvidos (mês)",
      value: metrics?.deptMetrics?.resolved_month || 0,
      icon: <ResolvedIcon sx={{ fontSize: 32 }} />,
      color: "#10b981",
      bgColor: "#d1fae5",
    },
    {
      title: "SLA Geral",
      value: `${metrics?.deptMetrics?.sla_compliance || 85}%`,
      icon: <TrendingIcon sx={{ fontSize: 32 }} />,
      color: "#8b5cf6",
      bgColor: "#ede9fe",
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Painel do Supervisor
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4}>
        Visão geral da equipe e métricas do departamento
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
              </TableRow>
            </TableHead>
            <TableBody>
              {metrics?.teamPerformance?.agents?.map((agent) => (
                <TableRow key={agent.id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Avatar
                        sx={{ width: 32, height: 32, bgcolor: "#dc2626" }}
                      >
                        {agent.name?.charAt(0)}
                      </Avatar>
                      {agent.name}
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Alertas SLA */}
      {metrics?.slaAlerts?.length > 0 && (
        <Paper sx={{ borderRadius: 3, p: 3, mb: 4, bgcolor: "#fef3c7" }}>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <WarningIcon sx={{ color: "#f59e0b" }} />
            <Typography variant="h6" fontWeight={600}>
              Alertas de SLA
            </Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {metrics.slaAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>{alert.ticket_number}</TableCell>
                    <TableCell>{alert.title}</TableCell>
                    <TableCell>
                      <StatusBadge status={alert.priority} type="priority" />
                    </TableCell>
                    <TableCell>{alert.assigned_to_name}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/tickets/${alert.id}`)}
                      >
                        Ver Ticket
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
          sx={{ bgcolor: "#3b82f6" }}
        >
          Relatórios Detalhados
        </Button>
        <Button
          variant="outlined"
          onClick={() => navigate("/admin/departments")}
        >
          Gerenciar Equipe
        </Button>
        <Button variant="outlined" onClick={() => navigate("/admin/sla")}>
          Configurar SLA
        </Button>
      </Box>
    </Box>
  );
};

export default SupervisorDashboard;
