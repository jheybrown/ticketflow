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
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  AttachFile as AttachFileIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ticketService from "../../services/ticketService";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const UserTicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comment, setComment] = useState("");
  const queryClient = useQueryClient();

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["user-ticket", id],
    queryFn: () => ticketService.getTicketById(id),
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

  const handleAddComment = () => {
    if (!comment.trim()) {
      toast.error("Digite um comentário");
      return;
    }
    addCommentMutation.mutate({ ticketId: id, comment });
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
          {/* Detalhes do Ticket */}
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Detalhes do Ticket
            </Typography>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
              <StatusBadge status={ticket.status} type="status" />
              <StatusBadge status={ticket.priority} type="priority" />
            </Box>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Criado em: {new Date(ticket.created_at).toLocaleString()}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Departamento: {ticket.department_name || "Não definido"}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Atendente: {ticket.assigned_to_name || "Aguardando atribuição"}
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body1">{ticket.description}</Typography>
          </Paper>

          {/* Comentários */}
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Comentários
            </Typography>
            {ticket.status !== "closed" && (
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
                <Box sx={{ display: "flex", gap: 2 }}>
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
                    <input type="file" hidden />
                  </Button>
                </Box>
              </Box>
            )}

            {ticket.status === "closed" && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Este ticket está fechado. Não é possível adicionar novos
                comentários.
              </Alert>
            )}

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
                      {comment.user_role === "agent" && (
                        <Chip
                          label="Suporte"
                          size="small"
                          sx={{ ml: 1, fontSize: "0.7rem", bgcolor: "#d1fae5" }}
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

        {/* Sidebar */}
        <Box sx={{ flex: "1 1 300px" }}>
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Prazo de SLA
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

          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Status do Ticket
            </Typography>
            <Box sx={{ mt: 2 }}>
              <StatusBadge status={ticket.status} type="status" size="large" />
            </Box>
            {ticket.status === "resolved" && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Seu ticket foi resolvido. Se o problema persistir, você pode
                reabri-lo respondendo este ticket.
              </Alert>
            )}
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default UserTicketDetail;
