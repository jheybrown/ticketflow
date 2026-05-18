import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Chip,
} from "@mui/material";
import {
  Add as AddIcon,
  ConfirmationNumber as TicketIcon,
  CheckCircle as ResolvedIcon,
  Schedule as PendingIcon,
  TrendingUp as TrendingIcon,
} from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import reportService from "../../services/reportService";
import LoadingSpinner from "../../components/LoadingSpinner";

const UserDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["user-dashboard-stats"],
    queryFn: reportService.getDashboardStats,
  });

  if (isLoading) return <LoadingSpinner />;

  const statCards = [
    {
      title: "Total Tickets",
      value: stats?.total_tickets || 0,
      icon: <TicketIcon sx={{ fontSize: 32 }} />,
      color: "#dc2626",
      bgColor: "#fee2e2",
    },
    {
      title: "Tickets Abertos",
      value: stats?.open_tickets || 0,
      icon: <PendingIcon sx={{ fontSize: 32 }} />,
      color: "#f59e0b",
      bgColor: "#fef3c7",
    },
    {
      title: "Resolvidos",
      value: stats?.resolved_tickets || 0,
      icon: <ResolvedIcon sx={{ fontSize: 32 }} />,
      color: "#10b981",
      bgColor: "#d1fae5",
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Olá, {user?.name}! 👋
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4}>
        Bem-vindo ao seu painel de atendimento. Acompanhe seus tickets e
        solicitações.
      </Typography>

      {/* Stats Cards */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          mb: 4,
        }}
      >
        {statCards.map((card, index) => (
          <Card
            key={index}
            sx={{
              flex: "1 1 250px",
              borderRadius: 3,
              cursor: "pointer",
              transition: "transform 0.2s",
              "&:hover": { transform: "translateY(-4px)" },
            }}
            onClick={() =>
              navigate(card.title === "Total Tickets" ? "/tickets" : "/tickets")
            }
          >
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

      {/* Ações Rápidas */}
      <Card sx={{ borderRadius: 3, mb: 4 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Ações Rápidas
          </Typography>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/tickets/create")}
              sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
            >
              Abrir Novo Ticket
            </Button>
            <Button
              variant="outlined"
              startIcon={<TicketIcon />}
              onClick={() => navigate("/tickets")}
            >
              Ver Meus Tickets
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Dicas Rápidas */}
      <Card sx={{ borderRadius: 3, bgcolor: "#f8fafc" }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            📌 Dicas Rápidas
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon>
                <TrendingIcon sx={{ color: "#dc2626" }} />
              </ListItemIcon>
              <ListItemText
                primary="Prioridades"
                secondary="Tickets urgentes são atendidos em até 1 hora"
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem>
              <ListItemIcon>
                <TicketIcon sx={{ color: "#10b981" }} />
              </ListItemIcon>
              <ListItemText
                primary="Acompanhamento"
                secondary="Você recebe notificações por email quando seu ticket é atualizado"
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem>
              <ListItemIcon>
                <PendingIcon sx={{ color: "#f59e0b" }} />
              </ListItemIcon>
              <ListItemText
                primary="Base de Conhecimento"
                secondary="Consulte a base de conhecimento antes de abrir um ticket"
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserDashboard;
