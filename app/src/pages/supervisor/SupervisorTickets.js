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
  Chip,
  TextField,
  InputAdornment,
  Pagination,
  MenuItem,
  Tab,
  Tabs,
  Avatar,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Assignment as AssignIcon,
  People as PeopleIcon,
} from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import ticketService from "../../services/ticketService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const SupervisorTickets = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    department_id: "",
    agent_id: "",
    search: "",
    page: 1,
    limit: 20,
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ["supervisor-tickets", tabValue, filters],
    queryFn: () => {
      const params = { ...filters };
      if (tabValue === 0) params.department_only = true;
      if (tabValue === 1) params.unassigned = true;
      if (tabValue === 2) params.sla_warning = true;
      return ticketService.getTickets(params);
    },
  });

  const { data: agents } = useQuery({
    queryKey: ["department-agents"],
    queryFn: async () => {
      const response = await fetch("/api/admin/department-agents");
      return response.json();
    },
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

  if (isLoading) return <LoadingSpinner />;

  const tickets = ticketsData?.tickets || [];
  const totalPages = Math.ceil((ticketsData?.total || 0) / filters.limit);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Gestão de Tickets
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={3}>
        Visualize e gerencie todos os tickets do departamento
      </Typography>

      <Paper sx={{ borderRadius: 2, overflow: "hidden" }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          sx={{ bgcolor: "#f8fafc", borderBottom: 1, borderColor: "divider" }}
        >
          <Tab label="Todos do Departamento" />
          <Tab label="Não Atribuídos" />
          <Tab label="Alerta SLA" />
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
              <TextField
                select
                label="Agente"
                name="agent_id"
                size="small"
                value={filters.agent_id}
                onChange={handleFilterChange}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="">Todos</MenuItem>
                {agents?.map((agent) => (
                  <MenuItem key={agent.id} value={agent.id}>
                    {agent.name}
                  </MenuItem>
                ))}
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
                  <TableCell>Agente</TableCell>
                  <TableCell>SLA</TableCell>
                  <TableCell>Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tickets.map((ticket) => (
                  <TableRow
                    key={ticket.id}
                    hover
                    sx={{
                      bgcolor: ticket.sla_warning ? "#fef3c7" : "inherit",
                    }}
                  >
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
                    <TableCell>
                      {ticket.assigned_to_name ? (
                        <Box display="flex" alignItems="center" gap={1}>
                          <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                            {ticket.assigned_to_name?.charAt(0)}
                          </Avatar>
                          {ticket.assigned_to_name}
                        </Box>
                      ) : (
                        <Chip
                          label="Não atribuído"
                          size="small"
                          sx={{ bgcolor: "#fee2e2", color: "#dc2626" }}
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      {ticket.sla_progress && (
                        <Box sx={{ minWidth: 80 }}>
                          <Typography variant="caption" display="block">
                            {ticket.sla_progress}%
                          </Typography>
                          <Box
                            sx={{
                              width: "100%",
                              height: 4,
                              bgcolor: "#e2e8f0",
                              borderRadius: 2,
                            }}
                          >
                            <Box
                              sx={{
                                width: `${ticket.sla_progress}%`,
                                height: 4,
                                bgcolor:
                                  ticket.sla_progress > 80
                                    ? "#dc2626"
                                    : ticket.sla_progress > 60
                                      ? "#f59e0b"
                                      : "#10b981",
                                borderRadius: 2,
                              }}
                            />
                          </Box>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/tickets/${ticket.id}`)}
                      >
                        <ViewIcon fontSize="small" />
                      </IconButton>
                      {!ticket.assigned_to && (
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => navigate(`/tickets/${ticket.id}`)}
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
                        Nenhum ticket encontrado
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

export default SupervisorTickets;
