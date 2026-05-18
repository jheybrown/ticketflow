// AgentTicketDetail.js - Com status, prioridade e escalonamento
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Chip,
  Divider,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Tab,
  Tabs,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Edit as EditIcon,
  PersonAdd as PersonAddIcon,
  PriorityHigh as PriorityHighIcon,
  Lock as LockIcon,
  Public as PublicIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import ticketService from "../../services/ticketService";
import userService from "../../services/userService";
import toast from "react-hot-toast";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const AgentTicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [comment, setComment] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  // Dialogs
  const [statusDialog, setStatusDialog] = useState(false);
  const [priorityDialog, setPriorityDialog] = useState(false);
  const [assignDialog, setAssignDialog] = useState(false);

  // Estados para formulários
  const [newStatus, setNewStatus] = useState("");
  const [newPriority, setNewPriority] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("");

  // Buscar detalhes do ticket
  const { data: ticket, isLoading } = useQuery({
    queryKey: ["ticket", id],
    queryFn: () => ticketService.getTicketById(id),
  });

  // Buscar agentes disponíveis para escalonamento
  const { data: availableAgents, isLoading: agentsLoading } = useQuery({
    queryKey: ["available-agents", ticket?.department_id],
    queryFn: () => userService.getAvailableAgents(ticket?.department_id),
    enabled: !!ticket?.department_id && assignDialog,
  });

  // Mutation para adicionar comentário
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

  // Mutation para atualizar status
  const updateStatusMutation = useMutation({
    mutationFn: ({ ticketId, status }) =>
      ticketService.updateTicketStatus(ticketId, status),
    onSuccess: () => {
      queryClient.invalidateQueries(["ticket", id]);
      setStatusDialog(false);
      toast.success("Status atualizado com sucesso");
    },
    onError: () => toast.error("Erro ao atualizar status"),
  });

  // Mutation para atualizar prioridade
  const updatePriorityMutation = useMutation({
    mutationFn: ({ ticketId, priority }) =>
      ticketService.updateTicketPriority(ticketId, priority),
    onSuccess: () => {
      queryClient.invalidateQueries(["ticket", id]);
      setPriorityDialog(false);
      toast.success("Prioridade atualizada com sucesso");
    },
    onError: () => toast.error("Erro ao atualizar prioridade"),
  });

  // Mutation para escalar/atribuir ticket
  const assignTicketMutation = useMutation({
    mutationFn: ({ ticketId, agentId }) =>
      ticketService.assignTicket(ticketId, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries(["ticket", id]);
      setAssignDialog(false);
      setSelectedAgent("");
      toast.success("Ticket escalado com sucesso");
    },
    onError: () => toast.error("Erro ao escalar ticket"),
  });

  const handleAddComment = () => {
    if (!comment.trim()) {
      toast.error("Digite um comentário");
      return;
    }
    addCommentMutation.mutate({
      ticketId: id,
      comment,
      isPrivate,
    });
  };

  const handleStatusChange = () => {
    if (!newStatus) {
      toast.error("Selecione um status");
      return;
    }
    updateStatusMutation.mutate({ ticketId: id, status: newStatus });
  };

  const handlePriorityChange = () => {
    if (!newPriority) {
      toast.error("Selecione uma prioridade");
      return;
    }
    updatePriorityMutation.mutate({ ticketId: id, priority: newPriority });
  };

  const handleAssignTicket = () => {
    if (!selectedAgent) {
      toast.error("Selecione um agente");
      return;
    }
    assignTicketMutation.mutate({ ticketId: id, agentId: selectedAgent });
  };

  const openStatusDialog = () => {
    setNewStatus(ticket?.status || "open");
    setStatusDialog(true);
  };

  const openPriorityDialog = () => {
    setNewPriority(ticket?.priority || "medium");
    setPriorityDialog(true);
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
      {/* Cabeçalho */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate("/agent/tickets")}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>
          {ticket.ticket_number} - {ticket.title}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Coluna Principal */}
        <Box sx={{ flex: "2 1 500px" }}>
          {/* Detalhes do Ticket */}
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Detalhes do Ticket
            </Typography>

            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
              <StatusBadge status={ticket.status} type="status" />
              <Chip
                label={getPriorityLabel(ticket.priority)}
                sx={{
                  bgcolor: `${getPriorityColor(ticket.priority)}20`,
                  color: getPriorityColor(ticket.priority),
                  fontWeight: 500,
                }}
              />
            </Box>

            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Criado por:</strong> {ticket.created_by_name}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Departamento:</strong>{" "}
              {ticket.department_name || "Não definido"}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Atribuído a:</strong>{" "}
              {ticket.assigned_to_name || "Não atribuído"}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Criado em:</strong>{" "}
              {new Date(ticket.created_at).toLocaleString()}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="body1">{ticket.description}</Typography>
          </Paper>

          {/* Comentários com Tabs */}
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Tabs
              value={tabValue}
              onChange={(e, v) => setTabValue(v)}
              sx={{ mb: 2 }}
            >
              <Tab label="Comentários" />
              <Tab label="Histórico" />
            </Tabs>

            {tabValue === 0 && (
              <>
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
                  <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    <Button
                      variant="contained"
                      startIcon={<SendIcon />}
                      onClick={handleAddComment}
                      disabled={addCommentMutation.isPending || !comment.trim()}
                      sx={{
                        bgcolor: "#dc2626",
                        "&:hover": { bgcolor: "#b91c1c" },
                      }}
                    >
                      {addCommentMutation.isPending ? (
                        <CircularProgress size={24} />
                      ) : (
                        "Enviar"
                      )}
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={isPrivate ? <LockIcon /> : <PublicIcon />}
                      onClick={() => setIsPrivate(!isPrivate)}
                      size="small"
                    >
                      {isPrivate ? "Comentário Privado" : "Comentário Público"}
                    </Button>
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
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Avatar
                            sx={{ width: 32, height: 32, bgcolor: "#dc2626" }}
                          >
                            {comment.user_name?.charAt(0)}
                          </Avatar>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {comment.user_name}
                          </Typography>
                          {comment.is_private && (
                            <Chip
                              label="Privado"
                              size="small"
                              icon={<LockIcon />}
                            />
                          )}
                        </Box>
                        <Typography variant="caption" color="textSecondary">
                          {new Date(comment.created_at).toLocaleString()}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ ml: 5 }}>
                        {comment.comment}
                      </Typography>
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
              </>
            )}

            {tabValue === 1 && (
              <Box>
                <Typography variant="body2" color="textSecondary">
                  Histórico do ticket será exibido aqui...
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>

        {/* Sidebar - Ações */}
        <Box sx={{ flex: "1 1 300px" }}>
          {/* Ações Rápidas */}
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Ações
            </Typography>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={openStatusDialog}
              sx={{ mb: 2 }}
            >
              Alterar Status
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<PriorityHighIcon />}
              onClick={openPriorityDialog}
              sx={{ mb: 2 }}
            >
              Alterar Prioridade
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<PersonAddIcon />}
              onClick={() => setAssignDialog(true)}
              sx={{ color: "#dc2626", borderColor: "#dc2626" }}
            >
              Escalar para outro Agente
            </Button>
          </Paper>

          {/* Informações de SLA */}
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              SLA
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Resposta até:</strong>{" "}
              {ticket.sla_response_deadline
                ? new Date(ticket.sla_response_deadline).toLocaleString()
                : "N/A"}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>Resolução até:</strong>{" "}
              {ticket.sla_resolution_deadline
                ? new Date(ticket.sla_resolution_deadline).toLocaleString()
                : "N/A"}
            </Typography>
            {ticket.first_response_at && (
              <Typography variant="body2" color="textSecondary">
                <strong>Primeira resposta:</strong>{" "}
                {new Date(ticket.first_response_at).toLocaleString()}
              </Typography>
            )}
          </Paper>

          {/* Informações do Cliente */}
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Solicitante
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Avatar sx={{ bgcolor: "#dc2626" }}>
                {ticket.created_by_name?.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="body1" fontWeight={500}>
                  {ticket.created_by_name}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Cliente
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* Dialog - Alterar Status */}
      <Dialog
        open={statusDialog}
        onClose={() => setStatusDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Alterar Status do Ticket</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              label="Status"
            >
              <MenuItem value="open">Aberto</MenuItem>
              <MenuItem value="in_progress">Em Andamento</MenuItem>
              <MenuItem value="resolved">Resolvido</MenuItem>
              <MenuItem value="closed">Fechado</MenuItem>
              <MenuItem value="waiting_customer">Aguardando Cliente</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog(false)}>Cancelar</Button>
          <Button
            onClick={handleStatusChange}
            variant="contained"
            disabled={updateStatusMutation.isPending}
            sx={{ bgcolor: "#dc2626" }}
          >
            {updateStatusMutation.isPending ? (
              <CircularProgress size={24} />
            ) : (
              "Atualizar"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog - Alterar Prioridade */}
      <Dialog
        open={priorityDialog}
        onClose={() => setPriorityDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Alterar Prioridade</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Prioridade</InputLabel>
            <Select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              label="Prioridade"
            >
              <MenuItem value="low">
                <Box display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      bgcolor: "#10b981",
                      borderRadius: "50%",
                    }}
                  />
                  Baixa
                </Box>
              </MenuItem>
              <MenuItem value="medium">
                <Box display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      bgcolor: "#eab308",
                      borderRadius: "50%",
                    }}
                  />
                  Média
                </Box>
              </MenuItem>
              <MenuItem value="high">
                <Box display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      bgcolor: "#f97316",
                      borderRadius: "50%",
                    }}
                  />
                  Alta
                </Box>
              </MenuItem>
              <MenuItem value="urgent">
                <Box display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      bgcolor: "#dc2626",
                      borderRadius: "50%",
                    }}
                  />
                  Urgente
                </Box>
              </MenuItem>
            </Select>
          </FormControl>
          <Alert severity="info" sx={{ mt: 2 }}>
            Alterar a prioridade também atualiza os prazos de SLA
            automaticamente.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPriorityDialog(false)}>Cancelar</Button>
          <Button
            onClick={handlePriorityChange}
            variant="contained"
            disabled={updatePriorityMutation.isPending}
            sx={{ bgcolor: "#dc2626" }}
          >
            {updatePriorityMutation.isPending ? (
              <CircularProgress size={24} />
            ) : (
              "Atualizar"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog - Escalar/Atribuir Ticket */}
      <Dialog
        open={assignDialog}
        onClose={() => setAssignDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Escalar Ticket para Outro Agente</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2, mt: 1 }}>
            Você está escalando este ticket para outro agente. Após a
            transferência, você não será mais responsável por ele.
          </Alert>

          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Selecionar Agente</InputLabel>
            <Select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              label="Selecionar Agente"
              disabled={agentsLoading}
            >
              <MenuItem value="">Selecione um agente</MenuItem>
              {availableAgents?.map((agent) => (
                <MenuItem key={agent.id} value={agent.id}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: "#10b981" }}>
                      {agent.name?.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2">{agent.name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {agent.email} • {agent.current_tickets || 0} tickets
                        ativos
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialog(false)}>Cancelar</Button>
          <Button
            onClick={handleAssignTicket}
            variant="contained"
            disabled={assignTicketMutation.isPending || !selectedAgent}
            sx={{ bgcolor: "#dc2626" }}
          >
            {assignTicketMutation.isPending ? (
              <CircularProgress size={24} />
            ) : (
              "Escalar Ticket"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AgentTicketDetail;
