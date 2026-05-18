import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
} from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";

const SupervisorTeam = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState("");
  const queryClient = useQueryClient();

  const { data: team, isLoading } = useQuery({
    queryKey: ["supervisor-team"],
    queryFn: async () => {
      const response = await api.get("/supervisor/team");
      return response.data;
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: async (userId) => {
      await api.post("/supervisor/team/add", { user_id: userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["supervisor-team"]);
      toast.success("Membro adicionado");
      setOpenDialog(false);
    },
    onError: () => toast.error("Erro ao adicionar membro"),
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Minha Equipe
      </Typography>

      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Typography variant="h6" fontWeight={600}>
            Membros do Departamento
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
            sx={{ bgcolor: "#dc2626" }}
          >
            Adicionar Membro
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: "#f8fafc" }}>
              <TableRow>
                <TableCell>Membro</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Função</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Tickets</TableCell>
                <TableCell>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {team?.map((member) => (
                <TableRow key={member.id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar
                        sx={{ bgcolor: "#dc2626", width: 32, height: 32 }}
                      >
                        {member.name?.charAt(0)}
                      </Avatar>
                      {member.name}
                    </Box>
                  </TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>
                    <StatusBadge status={member.role} type="role" />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={member.status} type="status" />
                  </TableCell>
                  <TableCell>{member.active_tickets || 0}</TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <DeleteIcon sx={{ color: "#dc2626" }} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Adicionar Membro</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            label="Selecionar Usuário"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            margin="normal"
          >
            <MenuItem value="1">João Silva - Agente</MenuItem>
            <MenuItem value="2">Maria Santos - Agente</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button
            onClick={() => addMemberMutation.mutate(selectedUser)}
            variant="contained"
            sx={{ bgcolor: "#dc2626" }}
          >
            Adicionar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SupervisorTeam;
