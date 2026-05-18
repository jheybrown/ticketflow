import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  InputAdornment,
  Pagination,
  MenuItem,
  Tab,
  Tabs,
  Chip,
  Avatar,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Assignment as AssignIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ticketService from "../../services/ticketService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const AgentTickets = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    search: "",
    page: 1,
    limit: 20,
  });
  const [showFilters, setShowFilters] = useState(false);
  const queryClient = useQueryClient();

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ["agent-tickets", tabValue, filters],
    queryFn: () => {
      const params = { ...filters };
      if (tabValue === 0) params.assigned_to_me = true;
      if (tabValue === 1) params.unassigned = true;
      return ticketService.getTickets(params);
    },
  });

  const assignMutation = useMutation({
    mutationFn: ({ ticketId, agentId }) =>
      ticketService.assignTicket(ticketId, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries(["agent-tickets"]);
      toast.success("Ticket atribuído com sucesso");
    },
    onError: () => toast.error("Erro ao atribuir ticket"),
  });

  const handleTabChange = (e, newValue) => {
    setTabValue(newValue);
    setFilters({ ...filters, page: 1 });
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  const handlePageChange = (event, value) => {
    setFilters({ ...filters, page: value });
  };

  const handleAssign = (ticketId) => {
    if (window.confirm("Atribuir este ticket a você?")) {
      assignMutation.mutate({ ticketId, agentId: "me" });
    }
  };

  if (isLoading) return <LoadingSpinner />;

  const tickets = ticketsData?.tickets || [];
  const totalPages = Math.ceil((ticketsData?.total || 0) / filters.limit);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Central de Tickets
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={3}>
        Gerencie os tickets atribuídos a você e disponíveis no seu departamento
      </Typography>

      <Paper sx={{ borderRadius: 2, overflow: "hidden" }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          sx={{ bgcolor: "#f8fafc", borderBottom: 1, borderColor: "divider" }}
        >
          <Tab label="Meus Tickets" />
          <Tab label="Disponíveis para Atribuição" />
        </Tabs>

        <Box sx={{ p: 2 }}>
          {/* Filtros */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
              alignItems: "center",
              mb: 2,
            }}
          >
            <TextField
              placeholder="Buscar tickets..."
              size="small"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value, page: 1 })
              }
              sx={{ flex: 1, minWidth: 200 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              startIcon={<FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
              variant="outlined"
              size="small"
            >
              Filtros
            </Button>
          </Box>

          {showFilters && (
            <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
              <TextField
                select
                label="Status"
                name="status"
                size="small"
                value={filters.status}
                onChange={handleFilterChange}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="open">Aberto</MenuItem>
                <MenuItem value="in_progress">Em Andamento</MenuItem>
                <MenuItem value="resolved">Resolvido</MenuItem>
                <MenuItem value="closed">Fechado</MenuItem>
                <MenuItem value="waiting_customer">Aguardando Cliente</MenuItem>
              </TextField>
              <TextField
                select
                label="Prioridade"
                name="priority"
                size="small"
                value={filters.priority}
                onChange={handleFilterChange}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="">Todas</MenuItem>
                <MenuItem value="urgent">Urgente</MenuItem>
                <MenuItem value="high">Alta</MenuItem>
                <MenuItem value="medium">Média</MenuItem>
                <MenuItem value="low">Baixa</MenuItem>
              </TextField>
            </Box>
          )}

          {/* Tabela */}
          <TableContainer sx={{ mt: 2 }}>
            <Table>
              <TableHead sx={{ bgcolor: "#f8fafc" }}>
                <TableRow>
                  <TableCell>Número</TableCell>
                  <TableCell>Título</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Prioridade</TableCell>
                  <TableCell>Solicitante</TableCell>
                  <TableCell>Departamento</TableCell>
                  <TableCell>Data</TableCell>
                  <TableCell>Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tickets.map((ticket) => (
                  <TableRow key={ticket.id} hover>
                    <TableCell>
                      <Typography fontWeight={500}>
                        {ticket.ticket_number}
                      </Typography>
                    </TableCell>
                    <TableCell>{ticket.title}</TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.status} type="status" />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.priority} type="priority" />
                    </TableCell>
                    <TableCell>{ticket.created_by_name}</TableCell>
                    <TableCell>{ticket.department_name || "-"}</TableCell>
                    <TableCell>
                      {new Date(ticket.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/tickets/${ticket.id}`)}
                      >
                        <ViewIcon fontSize="small" />
                      </IconButton>
                      {tabValue === 1 && !ticket.assigned_to && (
                        <IconButton
                          size="small"
                          onClick={() => handleAssign(ticket.id)}
                          sx={{ color: "#10b981" }}
                        >
                          <AssignIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {tickets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography color="textSecondary">
                        {tabValue === 0
                          ? "Nenhum ticket atribuído a você"
                          : "Nenhum ticket disponível no momento"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination
                count={totalPages}
                page={filters.page}
                onChange={handlePageChange}
                color="primary"
                sx={{
                  "& .MuiPaginationItem-root.Mui-selected": {
                    bgcolor: "#dc2626",
                    color: "white",
                  },
                }}
              />
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default AgentTickets;
