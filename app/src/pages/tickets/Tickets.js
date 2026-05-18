// Tickets.js - Completo e corrigido
import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  MenuItem,
  Alert,
  CircularProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  InputAdornment,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from "@mui/material";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Edit as EditIcon,
  AttachFile as AttachFileIcon,
  Lock as LockIcon,
  Public as PublicIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import ticketService from "../../services/ticketService";
import departmentService from "../../services/departmentService";
import toast from "react-hot-toast";

// ==================== COMPONENTE PRINCIPAL ====================
const Tickets = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Detectar qual view renderizar
  const isCreateRoute = location.pathname === "/tickets/create";
  const isDetailRoute = id && !isCreateRoute;

  if (isCreateRoute) {
    return <TicketCreateView navigate={navigate} />;
  }

  if (isDetailRoute) {
    return (
      <TicketDetailView
        id={id}
        navigate={navigate}
        user={user}
        queryClient={queryClient}
      />
    );
  }

  // Rota padrão: lista de tickets
  return <TicketListView navigate={navigate} user={user} />;
};

// ==================== LISTA DE TICKETS ====================
const TicketListView = ({ navigate, user }) => {
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    search: "",
    page: 1,
    limit: 20,
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ["tickets", filters],
    queryFn: () => ticketService.getTickets(filters),
  });

  const getStatusColor = (status) => {
    const colors = {
      open: "#f59e0b",
      in_progress: "#3b82f6",
      resolved: "#10b981",
      closed: "#64748b",
      waiting_customer: "#8b5cf6",
    };
    return colors[status] || "#64748b";
  };

  const getStatusLabel = (status) => {
    const labels = {
      open: "Aberto",
      in_progress: "Em Andamento",
      resolved: "Resolvido",
      closed: "Fechado",
      waiting_customer: "Aguardando Cliente",
    };
    return labels[status] || status;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: "#dc2626",
      high: "#f97316",
      medium: "#eab308",
      low: "#10b981",
    };
    return colors[priority] || "#64748b";
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      urgent: "Urgente",
      high: "Alta",
      medium: "Média",
      low: "Baixa",
    };
    return labels[priority] || priority;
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
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight={700}>
          Meus Tickets
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/tickets/create")}
          sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
        >
          Novo Ticket
        </Button>
      </Box>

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
          </Box>
        )}
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: "#f8fafc" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Ticket</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Título</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Prioridade</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Departamento</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Atribuído a</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Data</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Ações</TableCell>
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
                  <Chip
                    label={getStatusLabel(ticket.status)}
                    size="small"
                    sx={{
                      bgcolor: `${getStatusColor(ticket.status)}20`,
                      color: getStatusColor(ticket.status),
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={getPriorityLabel(ticket.priority)}
                    size="small"
                    sx={{
                      bgcolor: `${getPriorityColor(ticket.priority)}20`,
                      color: getPriorityColor(ticket.priority),
                    }}
                  />
                </TableCell>
                <TableCell>{ticket.department_name || "-"}</TableCell>
                <TableCell>
                  {ticket.assigned_to_name || "Não atribuído"}
                </TableCell>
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
                </TableCell>
              </TableRow>
            ))}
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
  );
};

// ==================== CRIAR TICKET ====================
const TicketCreateView = ({ navigate }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    department_id: "",
  });

  const { data: departments } = useQuery({
    queryKey: ["departments"],
    queryFn: departmentService.getDepartments,
  });

  const createTicketMutation = useMutation({
    mutationFn: ticketService.createTicket,
    onSuccess: (response) => {
      toast.success("Ticket criado com sucesso!");
      navigate(`/tickets/${response.ticketId}`);
    },
    onError: (error) =>
      toast.error(error.response?.data?.error || "Erro ao criar ticket"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    createTicketMutation.mutate(formData);
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, margin: "0 auto" }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Novo Ticket
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={3}>
        Preencha as informações abaixo para abrir um novo ticket
      </Typography>

      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Título"
            name="title"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, [e.target.name]: e.target.value })
            }
            required
            margin="normal"
            placeholder="Digite um título descritivo para o problema"
          />
          <TextField
            fullWidth
            label="Descrição"
            name="description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, [e.target.name]: e.target.value })
            }
            required
            margin="normal"
            multiline
            rows={6}
            placeholder="Descreva detalhadamente o problema ou solicitação..."
          />
          <TextField
            fullWidth
            select
            label="Prioridade"
            name="priority"
            value={formData.priority}
            onChange={(e) =>
              setFormData({ ...formData, priority: e.target.value })
            }
            margin="normal"
          >
            <MenuItem value="low">Baixa</MenuItem>
            <MenuItem value="medium">Média</MenuItem>
            <MenuItem value="high">Alta</MenuItem>
            <MenuItem value="urgent">Urgente</MenuItem>
          </TextField>
          <TextField
            fullWidth
            select
            label="Departamento"
            name="department_id"
            value={formData.department_id}
            onChange={(e) =>
              setFormData({ ...formData, department_id: e.target.value })
            }
            margin="normal"
          >
            <MenuItem value="">Selecione um departamento</MenuItem>
            {departments?.map((dept) => (
              <MenuItem key={dept.id} value={dept.id}>
                {dept.name}
              </MenuItem>
            ))}
          </TextField>

          <Alert severity="info" sx={{ my: 2 }}>
            <Typography variant="body2">
              Após criar o ticket, nosso time de suporte entrará em contato em
              breve.
              {formData.priority === "urgent" &&
                " Tickets urgentes têm prioridade máxima!"}
            </Typography>
          </Alert>

          <Box
            sx={{ display: "flex", gap: 2, justifyContent: "flex-end", mt: 3 }}
          >
            <Button variant="outlined" onClick={() => navigate("/tickets")}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createTicketMutation.isPending}
              sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
            >
              {createTicketMutation.isPending ? (
                <CircularProgress size={24} />
              ) : (
                "Criar Ticket"
              )}
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

// ==================== DETALHE DO TICKET ====================
const TicketDetailView = ({ id, navigate, user, queryClient }) => {
  const [comment, setComment] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [statusDialog, setStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["ticket", id],
    queryFn: () => ticketService.getTicketById(id),
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ ticketId, comment, isPrivate }) =>
      ticketService.addComment(ticketId, comment, isPrivate),
    onSuccess: () => {
      queryClient.invalidateQueries(["ticket", id]);
      setComment("");
      toast.success("Comentário adicionado");
    },
    onError: () => toast.error("Erro ao adicionar comentário"),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ ticketId, status }) =>
      ticketService.updateTicketStatus(ticketId, status),
    onSuccess: () => {
      queryClient.invalidateQueries(["ticket", id]);
      setStatusDialog(false);
      toast.success("Status atualizado");
    },
    onError: () => toast.error("Erro ao atualizar status"),
  });

  const getStatusColor = (status) => {
    const colors = {
      open: "#f59e0b",
      in_progress: "#3b82f6",
      resolved: "#10b981",
      closed: "#64748b",
      waiting_customer: "#8b5cf6",
    };
    return colors[status] || "#64748b";
  };

  const getStatusLabel = (status) => {
    const labels = {
      open: "Aberto",
      in_progress: "Em Andamento",
      resolved: "Resolvido",
      closed: "Fechado",
      waiting_customer: "Aguardando Cliente",
    };
    return labels[status] || status;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: "#dc2626",
      high: "#f97316",
      medium: "#eab308",
      low: "#10b981",
    };
    return colors[priority] || "#64748b";
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      urgent: "Urgente",
      high: "Alta",
      medium: "Média",
      low: "Baixa",
    };
    return labels[priority] || priority;
  };

  if (isLoading) return <LoadingSpinner />;
  if (!ticket) return <Typography>Ticket não encontrado</Typography>;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate("/tickets")}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>
          {ticket.ticket_number} - {ticket.title}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        <Box sx={{ flex: "2 1 500px" }}>
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Detalhes do Ticket
            </Typography>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
              <Chip
                label={getStatusLabel(ticket.status)}
                sx={{
                  bgcolor: `${getStatusColor(ticket.status)}20`,
                  color: getStatusColor(ticket.status),
                }}
              />
              <Chip
                label={getPriorityLabel(ticket.priority)}
                sx={{
                  bgcolor: `${getPriorityColor(ticket.priority)}20`,
                  color: getPriorityColor(ticket.priority),
                }}
              />
            </Box>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Criado por: {ticket.created_by_name}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Departamento: {ticket.department_name || "Não definido"}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Atribuído a: {ticket.assigned_to_name || "Não atribuído"}
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body1">{ticket.description}</Typography>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Comentários
            </Typography>
            <Box sx={{ mb: 3 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Adicione um comentário..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                sx={{ mb: 2 }}
              />
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <Button
                  variant="contained"
                  startIcon={<SendIcon />}
                  onClick={() =>
                    comment.trim() &&
                    addCommentMutation.mutate({
                      ticketId: id,
                      comment,
                      isPrivate,
                    })
                  }
                  disabled={!comment.trim()}
                  sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
                >
                  Enviar
                </Button>
                {user?.role !== "user" && (
                  <Button
                    variant="outlined"
                    startIcon={isPrivate ? <LockIcon /> : <PublicIcon />}
                    onClick={() => setIsPrivate(!isPrivate)}
                    size="small"
                  >
                    {isPrivate ? "Privado" : "Público"}
                  </Button>
                )}
              </Box>
            </Box>
            <Divider />
            <Box sx={{ mt: 3 }}>
              {ticket.comments?.map((comment, idx) => (
                <Box
                  key={comment.id}
                  sx={{
                    mb: 2,
                    pb: 2,
                    borderBottom:
                      idx < ticket.comments.length - 1
                        ? "1px solid #e2e8f0"
                        : "none",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={600}>
                      {comment.user_name}
                      {comment.is_private && (
                        <Chip
                          label="Privado"
                          size="small"
                          sx={{ ml: 1, fontSize: "0.7rem" }}
                        />
                      )}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {new Date(comment.created_at).toLocaleString()}
                    </Typography>
                  </Box>
                  <Typography variant="body2">{comment.comment}</Typography>
                </Box>
              ))}
              {(!ticket.comments || ticket.comments.length === 0) && (
                <Typography
                  variant="body2"
                  color="textSecondary"
                  textAlign="center"
                >
                  Nenhum comentário ainda.
                </Typography>
              )}
            </Box>
          </Paper>
        </Box>

        <Box sx={{ flex: "1 1 300px" }}>
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Ações
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setStatusDialog(true)}
              sx={{ mb: 2 }}
            >
              Alterar Status
            </Button>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<AttachFileIcon />}
              component="label"
            >
              Anexar Arquivo
              <input type="file" hidden />
            </Button>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              SLA
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Resposta até:{" "}
              {ticket.sla_response_deadline
                ? new Date(ticket.sla_response_deadline).toLocaleString()
                : "N/A"}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Resolução até:{" "}
              {ticket.sla_resolution_deadline
                ? new Date(ticket.sla_resolution_deadline).toLocaleString()
                : "N/A"}
            </Typography>
          </Paper>
        </Box>
      </Box>

      <Dialog open={statusDialog} onClose={() => setStatusDialog(false)}>
        <DialogTitle>Alterar Status</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            label="Novo Status"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            margin="normal"
          >
            <MenuItem value="open">Aberto</MenuItem>
            <MenuItem value="in_progress">Em Andamento</MenuItem>
            <MenuItem value="resolved">Resolvido</MenuItem>
            <MenuItem value="closed">Fechado</MenuItem>
            <MenuItem value="waiting_customer">Aguardando Cliente</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog(false)}>Cancelar</Button>
          <Button
            onClick={() =>
              updateStatusMutation.mutate({ ticketId: id, status: newStatus })
            }
            variant="contained"
            sx={{ bgcolor: "#dc2626" }}
          >
            Atualizar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ==================== LOADING SPINNER ====================
const LoadingSpinner = () => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
    }}
  >
    <CircularProgress sx={{ color: "#dc2626" }} />
  </Box>
);

export default Tickets;
