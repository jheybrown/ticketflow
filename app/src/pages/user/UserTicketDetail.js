// pages/user/UserTicketDetail.js - Versão Modernizada sem Grid
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  TextField,
  Divider,
  Chip,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  LinearProgress,
  Tooltip,
  Fade,
  Zoom,
  useTheme,
  alpha,
  Avatar,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  AttachFile as AttachFileIcon,
  ExpandMore as ExpandMoreIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  Business as DepartmentIcon,
  Build as ServiceIcon,
  Category as CategoryIcon,
  CheckCircle as ResolvedIcon,
  Warning as WarningIcon,
  Schedule as ScheduleIcon,
  Assignment as AssignmentIcon,
  Verified as VerifiedIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import CommentIcon from "@mui/icons-material/Comment";
import toast from "react-hot-toast";
import ticketService from "../../services/ticketService";
import serviceService from "../../services/serviceService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const UserTicketDetail = () => {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const [comment, setComment] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const queryClient = useQueryClient();

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["user-ticket", id],
    queryFn: () => ticketService.getTicketById(id),
  });

  const { data: serviceInfo } = useQuery({
    queryKey: ["ticket-service", ticket?.service_type_id],
    queryFn: () => serviceService.getServiceDetails(ticket?.service_type_id),
    enabled: !!ticket?.service_type_id,
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ ticketId, comment }) =>
      ticketService.addComment(ticketId, comment, false),
    onSuccess: () => {
      queryClient.invalidateQueries(["user-ticket", id]);
      setComment("");
      toast.success("Comentário adicionado");
    },
    onError: () => toast.error("Erro ao adicionar comentário"),
  });

  const uploadAttachmentMutation = useMutation({
    mutationFn: ({ ticketId, file }) =>
      ticketService.uploadAttachment(ticketId, file),
    onSuccess: () => {
      queryClient.invalidateQueries(["user-ticket", id]);
      setSelectedFile(null);
      toast.success("Arquivo anexado com sucesso");
    },
    onError: () => toast.error("Erro ao anexar arquivo"),
  });

  const handleAddComment = () => {
    if (!comment.trim()) {
      toast.error("Digite um comentário");
      return;
    }
    addCommentMutation.mutate({ ticketId: id, comment });
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Arquivo muito grande. Máximo 5MB");
      return;
    }

    setSelectedFile(file);
    uploadAttachmentMutation.mutate({ ticketId: id, file: file });
  };

  const calculateSLATimeRemaining = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate - now;

    if (diff <= 0) return { expired: true, message: "Expirado" };

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return { expired: false, message: `${days} dia${days > 1 ? "s" : ""}` };
    }
    if (hours > 0) {
      return { expired: false, message: `${hours}h ${minutes}min` };
    }
    return { expired: false, message: `${minutes} minutos` };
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
      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, margin: "0 auto" }}>
        {/* Header com gradiente */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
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
              onClick={() => navigate("/tickets")}
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.2) },
              }}
            >
              <ArrowBackIcon sx={{ color: theme.palette.primary.main }} />
            </IconButton>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={800}>
                {ticket.ticket_number}
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Layout Principal - Flexbox 2 colunas */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {/* Coluna Esquerda - Conteúdo Principal */}
          <Box sx={{ flex: "2 1 500px", minWidth: 280 }}>
            {/* Service Information Card */}
            {(ticket.service_type_id || ticket.service_subcategory_id) && (
              <Zoom in>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    mb: 3,
                    bgcolor: alpha(theme.palette.info.main, 0.05),
                    border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`,
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Informações do Serviço
                  </Typography>
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 3, mt: 1 }}
                  >
                    {ticket.service_type_id && (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                      >
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                          }}
                        >
                          <ServiceIcon
                            sx={{
                              color: theme.palette.primary.main,
                              fontSize: 18,
                            }}
                          />
                        </Avatar>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Tipo de Serviço
                          </Typography>
                          <Typography variant="body2" fontWeight={600}>
                            {serviceInfo?.name || "Serviço não identificado"}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    {ticket.service_subcategory_id && (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                      >
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            bgcolor: alpha(theme.palette.success.main, 0.1),
                          }}
                        >
                          <CategoryIcon
                            sx={{
                              color: theme.palette.success.main,
                              fontSize: 18,
                            }}
                          />
                        </Avatar>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Subcategoria
                          </Typography>
                          <Typography variant="body2" fontWeight={600}>
                            {ticket.service_subcategory_name ||
                              "Não especificada"}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Paper>
              </Zoom>
            )}

            {/* Ticket Details */}
            {/* Ticket Details - Versão com Tabela */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                mb: 3,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}
            >
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Detalhes do Ticket
              </Typography>

              {/* Tabela de Informações do Ticket */}
              <Box
                sx={{
                  width: "100%",
                  mb: 3,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: "100%", sm: "180px" },
                      p: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.05),
                      fontWeight: 600,
                      borderRight: {
                        sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      },
                      borderBottom: {
                        xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        sm: "none",
                      },
                    }}
                  >
                    Status
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5 }}>
                    <StatusBadge status={ticket.status} type="status" />
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: "100%", sm: "180px" },
                      p: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.05),
                      fontWeight: 600,
                      borderRight: {
                        sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      },
                      borderBottom: {
                        xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        sm: "none",
                      },
                    }}
                  >
                    Prioridade
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5 }}>
                    <StatusBadge status={ticket.priority} type="priority" />
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: "100%", sm: "180px" },
                      p: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.05),
                      fontWeight: 600,
                      borderRight: {
                        sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      },
                      borderBottom: {
                        xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        sm: "none",
                      },
                    }}
                  >
                    Número do Ticket
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5 }}>
                    <Typography variant="body2" fontWeight={500}>
                      {ticket.ticket_number}
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: "100%", sm: "180px" },
                      p: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.05),
                      fontWeight: 600,
                      borderRight: {
                        sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      },
                      borderBottom: {
                        xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        sm: "none",
                      },
                    }}
                  >
                    Título
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5 }}>
                    <Typography variant="body2">{ticket.title}</Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: "100%", sm: "180px" },
                      p: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.05),
                      fontWeight: 600,
                      borderRight: {
                        sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      },
                      borderBottom: {
                        xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        sm: "none",
                      },
                    }}
                  >
                    Departamento
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <DepartmentIcon
                        sx={{ fontSize: 16, color: "text.secondary" }}
                      />
                      <Typography variant="body2">
                        {ticket.department_name || "Não definido"}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: "100%", sm: "180px" },
                      p: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.05),
                      fontWeight: 600,
                      borderRight: {
                        sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      },
                      borderBottom: {
                        xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        sm: "none",
                      },
                    }}
                  >
                    Atendente
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5 }}>
                    {ticket.assigned_to_name ? (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <PersonIcon
                          sx={{ fontSize: 16, color: "text.secondary" }}
                        />
                        <Typography variant="body2">
                          {ticket.assigned_to_name}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Aguardando atribuição
                      </Typography>
                    )}
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: "100%", sm: "180px" },
                      p: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.05),
                      fontWeight: 600,
                      borderRight: {
                        sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      },
                      borderBottom: {
                        xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        sm: "none",
                      },
                    }}
                  >
                    Data de Criação
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5 }}>
                    <Typography variant="body2">
                      {new Date(ticket.created_at).toLocaleString()}
                    </Typography>
                  </Box>
                </Box>

                {ticket.resolved_at && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      "&:last-child": { borderBottom: "none" },
                    }}
                  >
                    <Box
                      sx={{
                        width: { xs: "100%", sm: "180px" },
                        p: 1.5,
                        bgcolor: alpha(theme.palette.grey[500], 0.05),
                        fontWeight: 600,
                        borderRight: {
                          sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        },
                        borderBottom: {
                          xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                          sm: "none",
                        },
                      }}
                    >
                      Data de Resolução
                    </Box>
                    <Box sx={{ flex: 1, p: 1.5 }}>
                      <Typography
                        variant="body2"
                        sx={{ color: theme.palette.success.main }}
                      >
                        {new Date(ticket.resolved_at).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                )}

                {ticket.sla_response_deadline && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      "&:last-child": { borderBottom: "none" },
                    }}
                  >
                    <Box
                      sx={{
                        width: { xs: "100%", sm: "180px" },
                        p: 1.5,
                        bgcolor: alpha(theme.palette.grey[500], 0.05),
                        fontWeight: 600,
                        borderRight: {
                          sm: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        },
                        borderBottom: {
                          xs: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                          sm: "none",
                        },
                      }}
                    >
                      SLA Resposta
                    </Box>
                    <Box sx={{ flex: 1, p: 1.5 }}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <TimeIcon
                          sx={{ color: responseSLAColor, fontSize: 16 }}
                        />
                        <Typography
                          variant="body2"
                          sx={{ color: responseSLAColor }}
                        >
                          {responseSLA?.message || "N/A"}
                        </Typography>
                      </Box>
                    </Box>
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

              {ticket.service_data && (
                <Accordion
                  sx={{
                    mt: 2,
                    bgcolor: alpha(theme.palette.grey[500], 0.05),
                    borderRadius: 2,
                  }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="body2" fontWeight={600}>
                      Dados Adicionais do Serviço
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <pre style={{ margin: 0, fontSize: 12, overflow: "auto" }}>
                      {JSON.stringify(ticket.service_data, null, 2)}
                    </pre>
                  </AccordionDetails>
                </Accordion>
              )}
            </Paper>

            {/* Comments Section */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}
            >
              <Typography variant="h6" fontWeight={700} gutterBottom>
                <CommentIcon
                  sx={{ mr: 1, verticalAlign: "middle", fontSize: 22 }}
                />
                Comentários
              </Typography>

              {ticket.status !== "closed" && ticket.status !== "resolved" && (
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
                  <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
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
                        "Enviar Comentário"
                      )}
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<AttachFileIcon />}
                      component="label"
                    >
                      Anexar Arquivo
                      <input type="file" hidden onChange={handleFileUpload} />
                    </Button>
                  </Box>
                  {selectedFile && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 1, display: "block" }}
                    >
                      Enviando: {selectedFile.name}
                    </Typography>
                  )}
                </Box>
              )}

              {(ticket.status === "closed" || ticket.status === "resolved") && (
                <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
                  {ticket.status === "closed"
                    ? "🔒 Este ticket está fechado. Não é possível adicionar novos comentários."
                    : "✅ Este ticket foi resolvido. Se o problema persistir, você pode reabri-lo respondendo este ticket."}
                </Alert>
              )}

              <Divider />

              <Box sx={{ mt: 3 }}>
                {ticket.comments?.map((comment, idx) => (
                  <Fade in key={comment.id} timeout={idx * 100}>
                    <Box
                      sx={{
                        mb: 2,
                        pb: 2,
                        borderBottom:
                          idx < ticket.comments.length - 1
                            ? `1px solid ${alpha(theme.palette.divider, 0.5)}`
                            : "none",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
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
                            flexWrap: "wrap",
                          }}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            {comment.user_name}
                          </Typography>
                          {comment.user_role === "agent" && (
                            <Chip
                              label="Suporte"
                              size="small"
                              sx={{
                                fontSize: "0.7rem",
                                bgcolor: alpha(theme.palette.success.main, 0.1),
                                height: 20,
                              }}
                            />
                          )}
                          {comment.user_role === "admin" && (
                            <Chip
                              label="Admin"
                              size="small"
                              sx={{
                                fontSize: "0.7rem",
                                bgcolor: alpha(theme.palette.error.main, 0.1),
                                height: 20,
                              }}
                            />
                          )}
                          {comment.is_private && (
                            <Chip
                              label="Privado"
                              size="small"
                              sx={{
                                fontSize: "0.7rem",
                                bgcolor: alpha(theme.palette.warning.main, 0.1),
                                height: 20,
                              }}
                            />
                          )}
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(comment.created_at).toLocaleString()}
                        </Typography>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: "pre-wrap", mt: 1 }}
                      >
                        {comment.comment}
                      </Typography>
                    </Box>
                  </Fade>
                ))}
                {(!ticket.comments || ticket.comments.length === 0) && (
                  <Box sx={{ textAlign: "center", py: 4 }}>
                    <CommentIcon
                      sx={{
                        fontSize: 48,
                        color: alpha(theme.palette.text.secondary, 0.3),
                        mb: 1,
                      }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Nenhum comentário ainda.
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Seja o primeiro a comentar neste ticket.
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Box>

          {/* Coluna Direita - Sidebar */}
          <Box sx={{ flex: "1 1 300px", minWidth: 260 }}>
            {/* SLA Status Card */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                mb: 3,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}
            >
              <Typography variant="h6" fontWeight={700} gutterBottom>
                <ScheduleIcon
                  sx={{ mr: 1, verticalAlign: "middle", fontSize: 22 }}
                />
                Prazo de SLA
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Tempo para Resposta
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
                    sx={{
                      color: theme.palette.success.main,
                      display: "block",
                      mt: 0.5,
                    }}
                  >
                    ✓ Respondido em{" "}
                    {new Date(ticket.first_response_at).toLocaleString()}
                  </Typography>
                )}
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Tempo para Resolução
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <TimeIcon sx={{ color: resolutionSLAColor, fontSize: 20 }} />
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
                    sx={{
                      color: theme.palette.success.main,
                      display: "block",
                      mt: 0.5,
                    }}
                  >
                    ✓ Resolvido em{" "}
                    {new Date(ticket.resolved_at).toLocaleString()}
                  </Typography>
                )}
              </Box>

              {ticket.sla_resolution_deadline && !ticket.resolved_at && (
                <Box sx={{ mt: 2 }}>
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
                      height: 8,
                      borderRadius: 4,
                      bgcolor: alpha(theme.palette.error.main, 0.2),
                      "& .MuiLinearProgress-bar": {
                        bgcolor: resolutionSLAColor,
                        borderRadius: 4,
                      },
                    }}
                  />
                </Box>
              )}
            </Paper>

            {/* Ticket Status Card */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                mb: 3,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}
            >
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Status do Ticket
              </Typography>
              <Box sx={{ mt: 2, textAlign: "center" }}>
                <StatusBadge
                  status={ticket.status}
                  type="status"
                  size="large"
                />
              </Box>

              {ticket.status === "resolved" && (
                <Alert severity="success" sx={{ mt: 2, borderRadius: 2 }}>
                  <ResolvedIcon
                    sx={{ fontSize: 16, mr: 1, verticalAlign: "middle" }}
                  />
                  Seu ticket foi resolvido. Se o problema persistir, você pode
                  reabri-lo.
                </Alert>
              )}

              {ticket.status === "open" && (
                <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                  Aguardando atribuição a um atendente.
                </Alert>
              )}

              {ticket.status === "in_progress" && (
                <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
                  Ticket em atendimento. Um suporte está trabalhando na sua
                  solicitação.
                </Alert>
              )}
            </Paper>

            {/* Service Info Card */}
            {serviceInfo && (
              <Zoom in>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    bgcolor: alpha(theme.palette.primary.main, 0.02),
                  }}
                >
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Sobre o Serviço
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      mb: 1,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: alpha(
                          serviceInfo.color || theme.palette.primary.main,
                          0.1,
                        ),
                      }}
                    >
                      <ServiceIcon
                        sx={{
                          color:
                            serviceInfo.color || theme.palette.primary.main,
                          fontSize: 18,
                        }}
                      />
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>
                      {serviceInfo.name}
                    </Typography>
                  </Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    mb={2}
                  >
                    {serviceInfo.description}
                  </Typography>
                  {serviceInfo.estimated_resolution_hours && (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mt: 2,
                        pt: 2,
                        borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                      }}
                    >
                      <AssignmentIcon
                        sx={{ fontSize: 16, color: "text.secondary" }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Tempo estimado: {serviceInfo.estimated_resolution_hours}{" "}
                        horas
                      </Typography>
                    </Box>
                  )}
                </Paper>
              </Zoom>
            )}
          </Box>
        </Box>
      </Box>
    </Fade>
  );
};

export default UserTicketDetail;
