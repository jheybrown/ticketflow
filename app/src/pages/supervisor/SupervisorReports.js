import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from "@mui/material";
import {
  Download as DownloadIcon,
  TrendingUp as TrendingIcon,
  Assignment as TicketIcon,
  CheckCircle as ResolvedIcon,
} from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import reportService from "../../services/reportService";
import LoadingSpinner from "../../components/LoadingSpinner";

const SupervisorReports = () => {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(1)).toISOString().split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });

  const { data: metrics, isLoading } = useQuery({
    queryKey: ["supervisor-reports", dateRange],
    queryFn: () => reportService.getDepartmentMetrics(dateRange),
  });

  const handleExport = async () => {
    const data = await reportService.exportTicketsCSV(dateRange);
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `relatorio_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (isLoading) return <LoadingSpinner />;

  const statCards = [
    {
      title: "Total Tickets",
      value: metrics?.total_tickets || 0,
      icon: <TicketIcon sx={{ fontSize: 32 }} />,
      color: "#3b82f6",
    },
    {
      title: "Resolvidos",
      value: metrics?.resolved || 0,
      icon: <ResolvedIcon sx={{ fontSize: 32 }} />,
      color: "#10b981",
    },
    {
      title: "SLA Compliance",
      value: `${metrics?.sla_compliance || 0}%`,
      icon: <TrendingIcon sx={{ fontSize: 32 }} />,
      color: "#8b5cf6",
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Relatórios do Departamento
      </Typography>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextField
            label="Data Inicial"
            type="date"
            value={dateRange.start}
            onChange={(e) =>
              setDateRange({ ...dateRange, start: e.target.value })
            }
            size="small"
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Data Final"
            type="date"
            value={dateRange.end}
            onChange={(e) =>
              setDateRange({ ...dateRange, end: e.target.value })
            }
            size="small"
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            sx={{ bgcolor: "#10b981" }}
          >
            Exportar CSV
          </Button>
        </Box>
      </Paper>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        {statCards.map((card, index) => (
          <Card key={index} sx={{ flex: "1 1 250px", borderRadius: 3 }}>
            <CardContent>
              <Typography color="textSecondary" variant="body2" gutterBottom>
                {card.title}
              </Typography>
              <Typography variant="h3" fontWeight={700} color={card.color}>
                {card.value}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Performance dos Agentes
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell>Agente</TableCell>
                <TableCell align="center">Atendidos</TableCell>
                <TableCell align="center">Resolvidos</TableCell>
                <TableCell align="center">Tempo Médio</TableCell>
                <TableCell align="center">SLA</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {metrics?.agent_performance?.map((agent) => (
                <TableRow key={agent.id} hover>
                  <TableCell>{agent.name}</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default SupervisorReports;
