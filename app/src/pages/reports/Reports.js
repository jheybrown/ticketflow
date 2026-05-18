import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Card,
  CardContent,
  MenuItem,
  TextField,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  Download as DownloadIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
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
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

const Reports = () => {
  const [reportType, setReportType] = useState("tickets");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  const { data: reportData, isLoading } = useQuery({
    queryKey: ["reports", reportType, dateRange],
    queryFn: async () => {
      const response = await api.get("/reports", {
        params: {
          type: reportType,
          startDate: dateRange.start,
          endDate: dateRange.end,
        },
      });
      return response.data;
    },
  });

  const handleExport = async () => {
    try {
      const response = await api.get("/reports/tickets/export", {
        params: dateRange,
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `tickets_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Relatório exportado com sucesso!");
    } catch (error) {
      toast.error("Erro ao exportar relatório");
    }
  };

  if (isLoading) return <LoadingSpinner />;

  const ticketData = [
    { month: "Jan", tickets: 45, resolved: 38 },
    { month: "Fev", tickets: 52, resolved: 42 },
    { month: "Mar", tickets: 48, resolved: 45 },
    { month: "Abr", tickets: 61, resolved: 55 },
    { month: "Mai", tickets: 55, resolved: 50 },
    { month: "Jun", tickets: 67, resolved: 60 },
  ];

  const priorityData = [
    { name: "Urgente", value: 12, color: "#dc2626" },
    { name: "Alta", value: 25, color: "#f97316" },
    { name: "Média", value: 45, color: "#eab308" },
    { name: "Baixa", value: 18, color: "#10b981" },
  ];

  const agentPerformance = [
    { name: "Carlos", resolved: 45, avgTime: 4.2 },
    { name: "Ana", resolved: 52, avgTime: 3.8 },
    { name: "Roberto", resolved: 38, avgTime: 5.1 },
    { name: "Fernanda", resolved: 41, avgTime: 4.5 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Relatórios
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={3}>
        Análise de métricas e desempenho do sistema
      </Typography>

      {/* Filtros */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
            alignItems: "flex-end",
          }}
        >
          <TextField
            select
            label="Tipo de Relatório"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="tickets">Tickets</MenuItem>
            <MenuItem value="performance">Performance de Agentes</MenuItem>
            <MenuItem value="sla">SLA</MenuItem>
          </TextField>
          <TextField
            type="date"
            label="Data Início"
            value={dateRange.start}
            onChange={(e) =>
              setDateRange({ ...dateRange, start: e.target.value })
            }
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            type="date"
            label="Data Fim"
            value={dateRange.end}
            onChange={(e) =>
              setDateRange({ ...dateRange, end: e.target.value })
            }
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
          >
            Exportar CSV
          </Button>
        </Box>
      </Paper>

      {/* Cards de métricas */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
        <Box sx={{ flex: "1 1 250px" }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Total Tickets
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                328
              </Typography>
              <Typography variant="caption" color="success.main">
                +12% este mês
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: "1 1 250px" }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Tickets Resolvidos
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                290
              </Typography>
              <Typography variant="caption" color="success.main">
                88.4% resolvidos
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: "1 1 250px" }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Tempo Médio Resolução
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                4.5
              </Typography>
              <Typography variant="caption" color="textSecondary">
                horas
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: "1 1 250px" }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Satisfação Média
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                4.8
              </Typography>
              <Typography variant="caption" color="success.main">
                /5.0
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Gráficos */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        <Box sx={{ flex: "2 1 500px" }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Evolução de Tickets
              </Typography>
              <Box sx={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ticketData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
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

        <Box sx={{ flex: "1 1 300px" }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Tickets por Prioridade
              </Typography>
              <Box sx={{ height: 350 }}>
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

        <Box sx={{ flex: "1 1 100%" }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Performance dos Agentes
              </Typography>
              <Box sx={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis yAxisId="left" orientation="left" stroke="#dc2626" />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#3b82f6"
                    />
                    <Tooltip />
                    <Legend />
                    <Bar
                      yAxisId="left"
                      dataKey="resolved"
                      fill="#dc2626"
                      name="Tickets Resolvidos"
                    />
                    <Bar
                      yAxisId="right"
                      dataKey="avgTime"
                      fill="#3b82f6"
                      name="Tempo Médio (h)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default Reports;
