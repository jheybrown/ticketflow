import React from "react";
import { Box, Typography, Paper, Card, CardContent } from "@mui/material";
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

const SupervisorAnalytics = () => {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["supervisor-analytics"],
    queryFn: async () => {
      const response = await api.get("/supervisor/analytics");
      return response.data;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  const priorityColors = {
    urgent: "#dc2626",
    high: "#f97316",
    medium: "#eab308",
    low: "#10b981",
  };

  const ticketsByPriority = [
    { priority: "urgent", count: 12 },
    { priority: "high", count: 25 },
    { priority: "medium", count: 45 },
    { priority: "low", count: 30 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Analytics do Departamento
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        <Paper sx={{ flex: "1 1 400px", p: 3, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Distribuição por Prioridade
          </Typography>
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ticketsByPriority}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ priority, percent }) =>
                    `${priority} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  dataKey="count"
                >
                  {ticketsByPriority.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={priorityColors[entry.priority]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        </Paper>

        <Paper sx={{ flex: "1 1 400px", p: 3, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Tickets por Mês
          </Typography>
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { month: "Jan", tickets: 65 },
                  { month: "Fev", tickets: 78 },
                  { month: "Mar", tickets: 92 },
                  { month: "Abr", tickets: 85 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="tickets" fill="#dc2626" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Paper>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mt: 3 }}>
        <Card sx={{ flex: "1 1 300px", borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600}>
              🎯 Taxa de Resolução
            </Typography>
            <Typography variant="h2" fontWeight={700} color="#10b981">
              87%
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: "1 1 300px", borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600}>
              ⚡ Tempo Médio
            </Typography>
            <Typography variant="h2" fontWeight={700} color="#3b82f6">
              8.5h
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: "1 1 300px", borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600}>
              📈 Produtividade
            </Typography>
            <Typography variant="h2" fontWeight={700} color="#f59e0b">
              42
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default SupervisorAnalytics;
