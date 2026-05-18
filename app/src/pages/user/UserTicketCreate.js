import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  MenuItem,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useQuery, useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ticketService from "../../services/ticketService";
import departmentService from "../../services/departmentService";
import LoadingSpinner from "../../components/LoadingSpinner";

const UserTicketCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    department_id: "",
  });

  const { data: departments, isLoading: deptsLoading } = useQuery({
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

  if (deptsLoading) return <LoadingSpinner />;

  return (
    <Box sx={{ p: 3, maxWidth: 800, margin: "0 auto" }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Novo Ticket
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={3}>
        Preencha as informações abaixo para abrir um novo ticket de suporte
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
            placeholder="Descreva detalhadamente o problema ou solicitação. Inclua passos para reproduzir, screenshots se possível, etc."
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
            helperText="Prioridade define o tempo de resposta do SLA"
          >
            <MenuItem value="low">
              Baixa - Sem urgência, posso aguardar
            </MenuItem>
            <MenuItem value="medium">
              Média - Importante, mas não urgente
            </MenuItem>
            <MenuItem value="high">Alta - Impacto significativo</MenuItem>
            <MenuItem value="urgent">Urgente - Paralisação crítica</MenuItem>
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
              breve. Você receberá notificações por email quando houver
              atualizações.
              {formData.priority === "urgent" &&
                " ⚠️ Tickets urgentes têm prioridade máxima e serão atendidos em até 1 hora!"}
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

export default UserTicketCreate;
