// pages/agent/AgentTickets.js - Versão Profissional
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
  Card,
  CardContent,
  useTheme,
  alpha,
  Fade,
  Zoom,
  Tooltip,
  Divider,
  Collapse,
  Badge,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Assignment as AssignIcon,
  Clear as ClearIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Schedule as ScheduleIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ticketService from "../../services/ticketService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const AgentTickets = () => {
  const theme = useTheme();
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

  const {
    data: ticketsData,
    isLoading,
    refetch,
  } = useQuery({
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
    if (window.confirm("Deseja atribuir este ticket a você?")) {
      assignMutation.mutate({ ticketId, agentId: "me" });
    }
  };

  const clearFilters = () => {
    setFilters({ ...filters, status: "", priority: "", search: "", page: 1 });
  };

  const hasActiveFilters =
    filters.status !== "" || filters.priority !== "" || filters.search !== "";

  if (isLoading) return <LoadingSpinner />;

  const tickets = ticketsData?.tickets || [];
  const totalPages = Math.ceil((ticketsData?.total || 0) / filters.limit);
  const totalTickets = ticketsData?.total || 0;

  // Estatísticas rápidas
  const stats = {
    total: totalTickets,
    urgent: tickets.filter((t) => t.priority === "urgent").length,
    high: tickets.filter((t) => t.priority === "high").length,
    open: tickets.filter(
      (t) => t.status === "open" || t.status === "in_progress",
    ).length,
  };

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
                  bgcolor: alpha("#3b82f6", 0.1),
                  color: "#3b82f6",
                  width: 48,
                  height: 48,
                }}
              >
                <ScheduleIcon />
              </Avatar>
              <Box>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  sx={{ color: "#334155" }}
                >
                  Central de Tickets
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b" }}>
                  Gerencie os tickets atribuídos a você e disponíveis no seu
                  departamento
                </Typography>
              </Box>
            </Box>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => refetch()}
              size="small"
              sx={{ borderColor: "#cbd5e1", color: "#64748b" }}
            >
              Atualizar
            </Button>
          </Box>
        </Paper>

        {/* Cards de Estatísticas Rápidas */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          <Card
            elevation={0}
            sx={{
              flex: "1 1 180px",
              minWidth: 150,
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
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Total
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    sx={{ color: "#334155" }}
                  >
                    {stats.total}
                  </Typography>
                </Box>
                <Avatar
                  sx={{ bgcolor: alpha("#64748b", 0.1), width: 40, height: 40 }}
                >
                  <ScheduleIcon sx={{ color: "#64748b" }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
          <Card
            elevation={0}
            sx={{
              flex: "1 1 180px",
              minWidth: 150,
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
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Em Andamento
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    sx={{ color: "#3b82f6" }}
                  >
                    {stats.open}
                  </Typography>
                </Box>
                <Avatar
                  sx={{ bgcolor: alpha("#3b82f6", 0.1), width: 40, height: 40 }}
                >
                  <ScheduleIcon sx={{ color: "#3b82f6" }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
          <Card
            elevation={0}
            sx={{
              flex: "1 1 180px",
              minWidth: 150,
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
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Urgentes
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    sx={{ color: "#dc2626" }}
                  >
                    {stats.urgent}
                  </Typography>
                </Box>
                <Avatar
                  sx={{ bgcolor: alpha("#dc2626", 0.1), width: 40, height: 40 }}
                >
                  <WarningIcon sx={{ color: "#dc2626" }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
          <Card
            elevation={0}
            sx={{
              flex: "1 1 180px",
              minWidth: 150,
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
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Alta Prioridade
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    sx={{ color: "#f97316" }}
                  >
                    {stats.high}
                  </Typography>
                </Box>
                <Avatar
                  sx={{ bgcolor: alpha("#f97316", 0.1), width: 40, height: 40 }}
                >
                  <WarningIcon sx={{ color: "#f97316" }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Tabela Principal */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            overflow: "hidden",
          }}
        >
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            sx={{
              px: 2,
              pt: 1,
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              bgcolor: "#f8fafc",
              "& .MuiTab-root.Mui-selected": { color: "#dc2626" },
              "& .MuiTabs-indicator": { backgroundColor: "#dc2626" },
            }}
          >
            <Tab
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  Meus Tickets
                  <Chip label={stats.total} size="small" />
                </Box>
              }
            />
            <Tab
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  Disponíveis para Atribuição
                </Box>
              }
            />
          </Tabs>

          <Box sx={{ p: 2 }}>
            {/* Barra de Pesquisa e Filtros */}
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
                placeholder="Buscar por número, título ou solicitante..."
                size="small"
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value, page: 1 })
                }
                sx={{ flex: "2 1 300px", minWidth: 250 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: "#94a3b8" }} />
                    </InputAdornment>
                  ),
                  endAdornment: filters.search && (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() =>
                          setFilters({ ...filters, search: "", page: 1 })
                        }
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                startIcon={<FilterIcon />}
                onClick={() => setShowFilters(!showFilters)}
                variant={showFilters ? "contained" : "outlined"}
                size="medium"
                sx={{
                  borderRadius: 2,
                  bgcolor: showFilters ? "#dc2626" : "transparent",
                  borderColor: showFilters ? "#dc2626" : "#cbd5e1",
                  color: showFilters ? "white" : "#64748b",
                  "&:hover": {
                    bgcolor: showFilters ? "#b91c1c" : alpha("#dc2626", 0.05),
                  },
                }}
              >
                Filtros
                {hasActiveFilters && (
                  <Badge color="error" variant="dot" sx={{ ml: 1 }} />
                )}
              </Button>
              {hasActiveFilters && (
                <Button
                  startIcon={<ClearIcon />}
                  onClick={clearFilters}
                  size="small"
                  sx={{ color: "#64748b" }}
                >
                  Limpar Filtros
                </Button>
              )}
            </Box>

            <Collapse in={showFilters}>
              <Box
                sx={{ display: "flex", gap: 2, mt: 2, mb: 2, flexWrap: "wrap" }}
              >
                <TextField
                  select
                  label="Status"
                  name="status"
                  size="small"
                  value={filters.status}
                  onChange={handleFilterChange}
                  sx={{ minWidth: 180 }}
                >
                  <MenuItem value="">Todos</MenuItem>
                  <MenuItem value="open">Aberto</MenuItem>
                  <MenuItem value="in_progress">Em Andamento</MenuItem>
                  <MenuItem value="resolved">Resolvido</MenuItem>
                  <MenuItem value="closed">Fechado</MenuItem>
                  <MenuItem value="waiting_customer">
                    Aguardando Cliente
                  </MenuItem>
                </TextField>
                <TextField
                  select
                  label="Prioridade"
                  name="priority"
                  size="small"
                  value={filters.priority}
                  onChange={handleFilterChange}
                  sx={{ minWidth: 180 }}
                >
                  <MenuItem value="">Todas</MenuItem>
                  <MenuItem value="urgent">
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <span>🔴</span> Urgente
                    </Box>
                  </MenuItem>
                  <MenuItem value="high">
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <span>🟠</span> Alta
                    </Box>
                  </MenuItem>
                  <MenuItem value="medium">
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <span>🟡</span> Média
                    </Box>
                  </MenuItem>
                  <MenuItem value="low">
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <span>🔵</span> Baixa
                    </Box>
                  </MenuItem>
                </TextField>
              </Box>
            </Collapse>

            <Divider sx={{ my: 2 }} />

            {/* Tabela */}
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      Número
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      Título
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      Status
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      Prioridade
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      Solicitante
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      Departamento
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      Data
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 600, color: "#475569" }}
                    >
                      Ações
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tickets.map((ticket, index) => (
                    <Zoom
                      in
                      key={ticket.id}
                      style={{ transitionDelay: `${index * 50}ms` }}
                    >
                      <TableRow hover>
                        <TableCell>
                          <Typography
                            fontWeight={600}
                            sx={{ color: "#334155" }}
                          >
                            {ticket.ticket_number}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: "#475569" }}>
                            {ticket.title}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={ticket.status} type="status" />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={ticket.priority}
                            type="priority"
                          />
                        </TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Avatar
                              sx={{
                                width: 24,
                                height: 24,
                                bgcolor: alpha("#64748b", 0.1),
                                fontSize: 12,
                              }}
                            >
                              {ticket.created_by_name?.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography variant="body2">
                              {ticket.created_by_name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={ticket.department_name || "-"}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: "#64748b" }}>
                            {new Date(ticket.created_at).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box
                            sx={{
                              display: "flex",
                              gap: 0.5,
                              justifyContent: "center",
                            }}
                          >
                            <Tooltip title="Visualizar Ticket">
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(`/tickets/${ticket.id}`)
                                }
                                sx={{ color: "#64748b" }}
                              >
                                <ViewIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            {tabValue === 1 && !ticket.assigned_to && (
                              <Tooltip title="Atribuir a mim">
                                <IconButton
                                  size="small"
                                  onClick={() => handleAssign(ticket.id)}
                                  sx={{ color: "#10b981" }}
                                >
                                  <AssignIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    </Zoom>
                  ))}
                  {tickets.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                        <Box sx={{ textAlign: "center" }}>
                          <ScheduleIcon
                            sx={{
                              fontSize: 48,
                              color: alpha("#64748b", 0.3),
                              mb: 1,
                            }}
                          />
                          <Typography variant="h6" sx={{ color: "#64748b" }}>
                            {tabValue === 0
                              ? "Nenhum ticket atribuído a você"
                              : "Nenhum ticket disponível no momento"}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                            {tabValue === 0
                              ? "Aguardando novos tickets serem atribuídos"
                              : "Verifique novamente mais tarde ou ajuste os filtros"}
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Paginação */}
            {totalPages > 1 && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                <Pagination
                  count={totalPages}
                  page={filters.page}
                  onChange={handlePageChange}
                  color="primary"
                  sx={{
                    "& .MuiPaginationItem-root": {
                      borderRadius: 1,
                    },
                    "& .MuiPaginationItem-root.Mui-selected": {
                      bgcolor: "#dc2626",
                      color: "white",
                      "&:hover": { bgcolor: "#b91c1c" },
                    },
                  }}
                />
              </Box>
            )}

            {/* Informação de total */}
            {totalTickets > 0 && (
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                  Mostrando {tickets.length} de {totalTickets} tickets
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Box>
    </Fade>
  );
};

export default AgentTickets;
