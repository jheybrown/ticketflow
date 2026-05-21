// pages/agent/AgentTicketDetail.js - Versão Profissional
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
  useTheme,
  alpha,
  Fade,
  Zoom,
  Tooltip,
  Card,
  CardContent,
  LinearProgress,
  Grid,
  Badge,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Edit as EditIcon,
  PersonAdd as PersonAddIcon,
  PriorityHigh as PriorityHighIcon,
  Lock as LockIcon,
  Public as PublicIcon,
  AccessTime as TimeIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Assignment as AssignmentIcon,
  History as HistoryIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Description as DescriptionIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import ticketService from "../../services/ticketService";
import userService from "../../services/userService";
import serviceService from "../../services/serviceService";
import toast from "react-hot-toast";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const AgentTicketDetail = () => {
  const theme = useTheme();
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

  // Buscar informações do serviço
  const { data: serviceInfo } = useQuery({
    queryKey: ["ticket-service", ticket?.service_type_id],
    queryFn: () => serviceService.getServiceDetails(ticket?.service_type_id),
    enabled: !!ticket?.service_type_id,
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

  const calculateSLATimeRemaining = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate - now;
    if (diff <= 0) return { expired: true, message: "Expirado", hours: 0 };
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return {
        expired: false,
        message: `${days} dia${days > 1 ? "s" : ""}`,
        hours,
      };
    }
    if (hours > 0)
      return { expired: false, message: `${hours}h ${minutes}min`, hours };
    return { expired: false, message: `${minutes} minutos`, hours: 0 };
  };

  const getSLAColor = (deadline) => {
    if (!deadline) return "#64748b";
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate - now;
    const hoursLeft = diff / (1000 * 60 * 60);
    if (hoursLeft <= 1) return "#dc2626";
    if (hoursLeft <= 4) return "#f97316";
    if (hoursLeft <= 24) return "#eab308";
    return "#10b981";
  };

  if (isLoading) return <LoadingSpinner />;
  if (!ticket) return <Typography>Ticket não encontrado</Typography>;

  const responseSLA = calculateSLATimeRemaining(ticket.sla_response_deadline);
  const resolutionSLA = calculateSLATimeRemaining(
    ticket.sla_resolution_deadline,
  );
  const responseSLAColor = getSLAColor(ticket.sla_response_deadline);
  const resolutionSLAColor = getSLAColor(ticket.sla_resolution_deadline);

  return (
    <Fade in timeout={500}>
      <Box sx={{ width: "100%", p: { xs: 2, md: 3 } }}>
        {/* Cabeçalho */}
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            p: 2,
            mb: 3,
            borderRadius: 2,
            bgcolor: "#ffffff",
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <IconButton
              onClick={() => navigate("/agent/tickets")}
              sx={{ color: "#64748b" }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h5"
                fontWeight={800}
                sx={{ color: "#334155" }}
              >
                {ticket.ticket_number}
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b" }}>
                {ticket.title}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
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
          </Box>
        </Paper>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {/* Coluna Principal */}
          <Box sx={{ flex: "2 1 500px", minWidth: 300 }}>
            {/* Detalhes do Ticket com Tabela */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 2,
                mb: 3,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{ color: "#334155", mb: 2 }}
              >
                Detalhes do Ticket
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    borderBottom: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                    py: 1,
                  }}
                >
                  <Typography
                    sx={{ width: 140, fontWeight: 600, color: "#475569" }}
                  >
                    Solicitante:
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        bgcolor: alpha("#dc2626", 0.1),
                        fontSize: 12,
                      }}
                    >
                      {ticket.created_by_name?.charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography>{ticket.created_by_name}</Typography>
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    borderBottom: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                    py: 1,
                  }}
                >
                  <Typography
                    sx={{ width: 140, fontWeight: 600, color: "#475569" }}
                  >
                    Departamento:
                  </Typography>
                  <Typography>
                    {ticket.department_name || "Não definido"}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    borderBottom: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                    py: 1,
                  }}
                >
                  <Typography
                    sx={{ width: 140, fontWeight: 600, color: "#475569" }}
                  >
                    Atribuído a:
                  </Typography>
                  <Typography>
                    {ticket.assigned_to_name || "Não atribuído"}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    borderBottom: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                    py: 1,
                  }}
                >
                  <Typography
                    sx={{ width: 140, fontWeight: 600, color: "#475569" }}
                  >
                    Data Criação:
                  </Typography>
                  <Typography>
                    {new Date(ticket.created_at).toLocaleString()}
                  </Typography>
                </Box>
                {ticket.resolved_at && (
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      borderBottom: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                      py: 1,
                    }}
                  >
                    <Typography
                      sx={{ width: 140, fontWeight: 600, color: "#475569" }}
                    >
                      Data Resolução:
                    </Typography>
                    <Typography sx={{ color: "#10b981" }}>
                      {new Date(ticket.resolved_at).toLocaleString()}
                    </Typography>
                  </Box>
                )}
                {ticket.closed_at && (
                  <Box sx={{ display: "flex", flexWrap: "wrap", py: 1 }}>
                    <Typography
                      sx={{ width: 140, fontWeight: 600, color: "#475569" }}
                    >
                      Data Fechamento:
                    </Typography>
                    <Typography>
                      {new Date(ticket.closed_at).toLocaleString()}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography
                variant="body1"
                sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}
              >
                {ticket.description}
              </Typography>

              {/* Informações do Serviço */}
              {serviceInfo && (
                <Box sx={{ mt: 2, p: 2, bgcolor: "#f8fafc", borderRadius: 2 }}>
                  <Typography
                    variant="subtitle2"
                    fontWeight={600}
                    sx={{ color: "#334155", mb: 1 }}
                  >
                    Informações do Serviço
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    <Chip
                      icon={<DescriptionIcon />}
                      label={serviceInfo.name}
                      size="small"
                    />
                    {serviceInfo.estimated_resolution_hours && (
                      <Chip
                        icon={<TimeIcon />}
                        label={`~${serviceInfo.estimated_resolution_hours}h estimado`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>
                </Box>
              )}
            </Paper>

            {/* Comentários com Tabs */}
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
                onChange={(e, v) => setTabValue(v)}
                sx={{
                  px: 2,
                  pt: 1,
                  borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                  "& .MuiTab-root.Mui-selected": { color: "#dc2626" },
                  "& .MuiTabs-indicator": { backgroundColor: "#dc2626" },
                }}
              >
                <Tab
                  icon={<ChatIcon />}
                  iconPosition="start"
                  label="Comentários"
                />
                <Tab
                  icon={<HistoryIcon />}
                  iconPosition="start"
                  label="Histórico"
                />
              </Tabs>

              <Box sx={{ p: 3 }}>
                {tabValue === 0 && (
                  <Box>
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
                          onClick={handleAddComment}
                          disabled={
                            addCommentMutation.isPending || !comment.trim()
                          }
                          sx={{
                            bgcolor: "#dc2626",
                            "&:hover": { bgcolor: "#b91c1c" },
                            borderRadius: 2,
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
                          sx={{ borderColor: "#cbd5e1", color: "#64748b" }}
                        >
                          {isPrivate
                            ? "Comentário Privado"
                            : "Comentário Público"}
                        </Button>
                      </Box>
                    </Box>
                    <Divider />
                    <Box sx={{ mt: 3, maxHeight: 400, overflowY: "auto" }}>
                      {ticket.comments?.map((comment, idx) => (
                        <Box
                          key={comment.id}
                          sx={{
                            mb: 2,
                            pb: 2,
                            borderBottom:
                              idx < ticket.comments.length - 1
                                ? `1px solid ${alpha("#e2e8f0", 0.5)}`
                                : "none",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              mb: 1,
                              flexWrap: "wrap",
                              gap: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  bgcolor: alpha("#dc2626", 0.1),
                                  color: "#dc2626",
                                }}
                              >
                                {comment.user_name?.charAt(0).toUpperCase()}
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
                              {comment.user_role === "agent" && (
                                <Chip
                                  label="Agente"
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                            <Typography
                              variant="caption"
                              sx={{ color: "#94a3b8" }}
                            >
                              {new Date(comment.created_at).toLocaleString()}
                            </Typography>
                          </Box>
                          <Typography variant="body2" sx={{ ml: 5 }}>
                            {comment.comment}
                          </Typography>
                        </Box>
                      ))}
                      {(!ticket.comments || ticket.comments.length === 0) && (
                        <Box textAlign="center" py={4}>
                          <ChatIcon
                            sx={{
                              fontSize: 48,
                              color: alpha("#64748b", 0.3),
                              mb: 1,
                            }}
                          />
                          <Typography color="textSecondary">
                            Nenhum comentário ainda.
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                )}

                {tabValue === 1 && (
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{ color: "#64748b", textAlign: "center", py: 4 }}
                    >
                      Histórico de alterações será exibido aqui em breve...
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Box>

          {/* Sidebar - Ações e Informações */}
          <Box sx={{ flex: "1 1 320px", minWidth: 280 }}>
            {/* SLA Status Card */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                mb: 3,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "#334155", mb: 2 }}
                >
                  <ScheduleIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                  Prazo de SLA
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#64748b", mb: 0.5 }}
                  >
                    Resposta
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <TimeIcon sx={{ color: responseSLAColor, fontSize: 20 }} />
                    <Typography
                      variant="body1"
                      fontWeight={600}
                      sx={{ color: responseSLAColor }}
                    >
                      {responseSLA?.message || "N/A"}
                    </Typography>
                  </Box>
                  {ticket.first_response_at && (
                    <Typography
                      variant="caption"
                      sx={{ color: "#10b981", display: "block", mt: 0.5 }}
                    >
                      ✓ Respondido em{" "}
                      {new Date(ticket.first_response_at).toLocaleString()}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#64748b", mb: 0.5 }}
                  >
                    Resolução
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <TimeIcon
                      sx={{ color: resolutionSLAColor, fontSize: 20 }}
                    />
                    <Typography
                      variant="body1"
                      fontWeight={600}
                      sx={{ color: resolutionSLAColor }}
                    >
                      {resolutionSLA?.message || "N/A"}
                    </Typography>
                  </Box>
                  {ticket.resolved_at && (
                    <Typography
                      variant="caption"
                      sx={{ color: "#10b981", display: "block", mt: 0.5 }}
                    >
                      ✓ Resolvido em{" "}
                      {new Date(ticket.resolved_at).toLocaleString()}
                    </Typography>
                  )}
                </Box>
                {!ticket.resolved_at && ticket.sla_resolution_deadline && (
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(
                      100,
                      ((new Date() - new Date(ticket.created_at)) /
                        (new Date(ticket.sla_resolution_deadline) -
                          new Date(ticket.created_at))) *
                        100,
                    )}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: alpha("#dc2626", 0.2),
                      "& .MuiLinearProgress-bar": {
                        bgcolor: resolutionSLAColor,
                        borderRadius: 3,
                      },
                    }}
                  />
                )}
              </CardContent>
            </Card>

            {/* Ações Rápidas */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                mb: 3,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "#334155", mb: 2 }}
                >
                  Ações Rápidas
                </Typography>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<EditIcon />}
                    onClick={openStatusDialog}
                    sx={{ borderRadius: 2, justifyContent: "flex-start" }}
                  >
                    Alterar Status
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<PriorityHighIcon />}
                    onClick={openPriorityDialog}
                    sx={{ borderRadius: 2, justifyContent: "flex-start" }}
                  >
                    Alterar Prioridade
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<PersonAddIcon />}
                    onClick={() => setAssignDialog(true)}
                    sx={{
                      borderRadius: 2,
                      justifyContent: "flex-start",
                      borderColor: "#dc2626",
                      color: "#dc2626",
                    }}
                  >
                    Escalar para outro Agente
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {/* Informações do Cliente */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                mb: 3,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "#334155", mb: 2 }}
                >
                  <PersonIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                  Solicitante
                </Typography>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}
                >
                  <Avatar sx={{ width: 48, height: 48, bgcolor: "#dc2626" }}>
                    {ticket.created_by_name?.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="body1" fontWeight={600}>
                      {ticket.created_by_name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      Cliente
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ my: 1.5 }} />
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}
                >
                  <EmailIcon sx={{ fontSize: 16, color: "#64748b" }} />
                  <Typography variant="body2">
                    {ticket.created_by_email || "Email não disponível"}
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Informações do Ticket */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "#334155", mb: 2 }}
                >
                  <AssignmentIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                  Informações Adicionais
                </Typography>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      Tempo de atendimento
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {ticket.resolved_at
                        ? `${Math.floor((new Date(ticket.resolved_at) - new Date(ticket.created_at)) / (1000 * 60 * 60))} horas`
                        : "Em andamento"}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      Total de interações
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {ticket.comments?.length || 0} comentários
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      Última atualização
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {new Date(ticket.updated_at).toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Dialog - Alterar Status */}
        <Dialog
          open={statusDialog}
          onClose={() => setStatusDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle
            sx={{
              bgcolor: "#f8fafc",
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography variant="h6" fontWeight={700}>
              Alterar Status do Ticket
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                label="Status"
              >
                <MenuItem value="open">🟡 Aberto</MenuItem>
                <MenuItem value="in_progress">🔵 Em Andamento</MenuItem>
                <MenuItem value="resolved">🟢 Resolvido</MenuItem>
                <MenuItem value="closed">⚫ Fechado</MenuItem>
                <MenuItem value="waiting_customer">
                  🟣 Aguardando Cliente
                </MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions
            sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
          >
            <Button onClick={() => setStatusDialog(false)} variant="outlined">
              Cancelar
            </Button>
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
          <DialogTitle
            sx={{
              bgcolor: "#f8fafc",
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography variant="h6" fontWeight={700}>
              Alterar Prioridade
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Prioridade</InputLabel>
              <Select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                label="Prioridade"
              >
                <MenuItem value="low">🔵 Baixa</MenuItem>
                <MenuItem value="medium">🟡 Média</MenuItem>
                <MenuItem value="high">🟠 Alta</MenuItem>
                <MenuItem value="urgent">🔴 Urgente</MenuItem>
              </Select>
            </FormControl>
            <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
              Alterar a prioridade também atualiza os prazos de SLA
              automaticamente.
            </Alert>
          </DialogContent>
          <DialogActions
            sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
          >
            <Button onClick={() => setPriorityDialog(false)} variant="outlined">
              Cancelar
            </Button>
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

        {/* Dialog - Escalar Ticket */}
        <Dialog
          open={assignDialog}
          onClose={() => setAssignDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle
            sx={{
              bgcolor: "#f8fafc",
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography variant="h6" fontWeight={700}>
              Escalar Ticket
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
              Você está escalando este ticket para outro agente. Após a
              transferência, você não será mais responsável por ele.
            </Alert>
            <FormControl fullWidth>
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
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar
                        sx={{ width: 32, height: 32, bgcolor: "#10b981" }}
                      >
                        {agent.name?.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2">{agent.name}</Typography>
                        <Typography variant="caption" sx={{ color: "#94a3b8" }}>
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
          <DialogActions
            sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
          >
            <Button onClick={() => setAssignDialog(false)} variant="outlined">
              Cancelar
            </Button>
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
    </Fade>
  );
};

export default AgentTicketDetail;
