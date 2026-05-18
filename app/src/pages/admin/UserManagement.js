// UserManagement.js - Arquivo único com todas as funcionalidades
import React, { useState, useEffect } from "react";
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
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Tooltip,
  CircularProgress,
  Tabs,
  Tab,
  Divider,
  FormControlLabel,
  Switch,
  Alert,
} from "@mui/material";
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  VpnKey as ResetPasswordIcon,
  History as HistoryIcon,
  Block as BlockIcon,
  CheckCircle as ActiveIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../services/api";

// ==================== COMPONENTE PRINCIPAL ====================
const UserManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingHistory, setViewingHistory] = useState(null);

  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const response = await api.get("/users");
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-users"]);
      toast.success("Usuário excluído com sucesso");
    },
    onError: () => toast.error("Erro ao excluir usuário"),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.post(`/admin/users/${id}/reset-password`);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(`Nova senha: ${data.newPassword} - Enviada por email`);
    },
    onError: () => toast.error("Erro ao resetar senha"),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      await api.put(`/users/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-users"]);
      toast.success("Status atualizado com sucesso");
    },
    onError: () => toast.error("Erro ao atualizar status"),
  });

  const getRoleColor = (role) => {
    const colors = {
      admin: "#dc2626",
      supervisor: "#f59e0b",
      agent: "#10b981",
      user: "#6366f1",
    };
    return colors[role] || "#64748b";
  };

  const getRoleLabel = (role) => {
    const labels = {
      admin: "Administrador",
      supervisor: "Supervisor",
      agent: "Agente",
      user: "Usuário",
    };
    return labels[role] || role;
  };

  const filteredUsers = users?.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus =
      statusFilter === "all" || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Gestão de Usuários
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4}>
        Gerencie todos os usuários do sistema, permissões e departamentos
      </Typography>

      {/* Filtros e ações */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            alignItems: "center",
          }}
        >
          <Box sx={{ flex: "2 1 250px" }}>
            <TextField
              fullWidth
              placeholder="Buscar por nome ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Box sx={{ flex: "1 1 150px" }}>
            <TextField
              fullWidth
              select
              label="Função"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              size="small"
            >
              <MenuItem value="all">Todas</MenuItem>
              <MenuItem value="admin">Administrador</MenuItem>
              <MenuItem value="supervisor">Supervisor</MenuItem>
              <MenuItem value="agent">Agente</MenuItem>
              <MenuItem value="user">Usuário</MenuItem>
            </TextField>
          </Box>
          <Box sx={{ flex: "1 1 150px" }}>
            <TextField
              fullWidth
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              size="small"
            >
              <MenuItem value="all">Todos</MenuItem>
              <MenuItem value="active">Ativo</MenuItem>
              <MenuItem value="inactive">Inativo</MenuItem>
            </TextField>
          </Box>
          <Box sx={{ flex: "1 1 200px" }}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEditingUser(null);
                setOpenDialog(true);
              }}
              sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
            >
              Novo Usuário
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Tabela de usuários */}
      <TableContainer
        component={Paper}
        sx={{ borderRadius: 2, overflowX: "auto" }}
      >
        <Table sx={{ minWidth: 800 }}>
          <TableHead sx={{ bgcolor: "#f8fafc" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Usuário</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Função</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Último Login</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">
                Ações
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers?.map((user) => (
              <TableRow key={user.id} hover>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar
                      sx={{
                        bgcolor: getRoleColor(user.role),
                        width: 36,
                        height: 36,
                      }}
                    >
                      {user.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography fontWeight={500}>{user.name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        ID: {user.id}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip
                    label={getRoleLabel(user.role)}
                    size="small"
                    sx={{
                      bgcolor: `${getRoleColor(user.role)}20`,
                      color: getRoleColor(user.role),
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.status === "active" ? "Ativo" : "Inativo"}
                    size="small"
                    sx={{
                      bgcolor: user.status === "active" ? "#d1fae5" : "#fee2e2",
                      color: user.status === "active" ? "#10b981" : "#dc2626",
                    }}
                  />
                </TableCell>
                <TableCell>
                  {user.last_login
                    ? new Date(user.last_login).toLocaleDateString()
                    : "Nunca"}
                </TableCell>
                <TableCell align="center">
                  <Box
                    sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}
                  >
                    <Tooltip title="Editar">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditingUser(user);
                          setOpenDialog(true);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Histórico">
                      <IconButton
                        size="small"
                        onClick={() => setViewingHistory(user)}
                      >
                        <HistoryIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Resetar Senha">
                      <IconButton
                        size="small"
                        onClick={() => resetPasswordMutation.mutate(user.id)}
                      >
                        <ResetPasswordIcon
                          fontSize="small"
                          sx={{ color: "#f59e0b" }}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip
                      title={user.status === "active" ? "Inativar" : "Ativar"}
                    >
                      <IconButton
                        size="small"
                        onClick={() =>
                          toggleStatusMutation.mutate({
                            id: user.id,
                            status:
                              user.status === "active" ? "inactive" : "active",
                          })
                        }
                      >
                        {user.status === "active" ? (
                          <BlockIcon
                            fontSize="small"
                            sx={{ color: "#dc2626" }}
                          />
                        ) : (
                          <ActiveIcon
                            fontSize="small"
                            sx={{ color: "#10b981" }}
                          />
                        )}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Excluir">
                      <IconButton
                        size="small"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Tem certeza que deseja excluir ${user.name}?`,
                            )
                          )
                            deleteMutation.mutate(user.id);
                        }}
                      >
                        <DeleteIcon
                          fontSize="small"
                          sx={{ color: "#dc2626" }}
                        />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
            {filteredUsers?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Typography color="textSecondary">
                    Nenhum usuário encontrado
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog de cadastro/edição */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingUser ? "Editar Usuário" : "Novo Usuário"}
        </DialogTitle>
        <DialogContent>
          <UserForm
            user={editingUser}
            onSuccess={() => {
              setOpenDialog(false);
              queryClient.invalidateQueries(["admin-users"]);
            }}
            onCancel={() => setOpenDialog(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog de histórico */}
      <Dialog
        open={!!viewingHistory}
        onClose={() => setViewingHistory(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>Histórico do Usuário - {viewingHistory?.name}</DialogTitle>
        <DialogContent>
          {viewingHistory && <UserHistoryDialog userId={viewingHistory.id} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewingHistory(null)}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ==================== FORMULÁRIO DE USUÁRIO ====================
const UserForm = ({ user, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    status: "active",
  });
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [supervisorDepts, setSupervisorDepts] = useState([]);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const { data: departments } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const response = await api.get("/departments");
      return response.data;
    },
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role,
        status: user.status,
      });
      const fetchUserDepts = async () => {
        const response = await api.get(`/admin/users/${user.id}/history`);
        const userDepts = response.data.departments || [];
        setSelectedDepartments(userDepts.map((d) => d.id));
        setSupervisorDepts(
          userDepts.filter((d) => d.is_supervisor).map((d) => d.id),
        );
      };
      fetchUserDepts();
    }
  }, [user]);

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/users", data);
      return response.data;
    },
    onSuccess: async (data) => {
      for (const deptId of selectedDepartments) {
        await api.post("/departments/assign", {
          user_id: data.userId,
          department_id: deptId,
          is_supervisor: supervisorDepts.includes(deptId),
        });
      }
      toast.success("Usuário criado com sucesso!");
      onSuccess();
    },
    onError: (error) =>
      toast.error(error.response?.data?.error || "Erro ao criar usuário"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/users/${id}`, data);
      return response.data;
    },
    onSuccess: async () => {
      if (user) {
        const currentDepts = await api.get(`/admin/users/${user.id}/history`);
        for (const dept of currentDepts.data.departments) {
          if (!selectedDepartments.includes(dept.id))
            await api.delete(
              `/admin/departments/${dept.id}/members/${user.id}`,
            );
        }
        for (const deptId of selectedDepartments) {
          await api.post("/departments/assign", {
            user_id: user.id,
            department_id: deptId,
            is_supervisor: supervisorDepts.includes(deptId),
          });
        }
      }
      toast.success("Usuário atualizado com sucesso!");
      onSuccess();
    },
    onError: () => toast.error("Erro ao atualizar usuário"),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (!user && !formData.password) {
      toast.error("Senha é obrigatória para novos usuários");
      setLoading(false);
      return;
    }
    if (formData.password && formData.password.length < 6) {
      toast.error("A senha deve ter no mínimo 6 caracteres");
      setLoading(false);
      return;
    }
    const submitData = { ...formData };
    if (!submitData.password) delete submitData.password;
    if (user) await updateMutation.mutate({ id: user.id, data: submitData });
    else await createMutation.mutate(submitData);
    setLoading(false);
  };

  const handleDepartmentToggle = (deptId) => {
    setSelectedDepartments((prev) =>
      prev.includes(deptId)
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId],
    );
  };

  const handleSupervisorToggle = (deptId) => {
    setSupervisorDepts((prev) =>
      prev.includes(deptId)
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId],
    );
  };

  const isSupervisor =
    formData.role === "supervisor" || formData.role === "admin";

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <TextField
        fullWidth
        label="Nome Completo"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        margin="normal"
        required
      />
      <TextField
        fullWidth
        label="Email"
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        margin="normal"
        required
      />
      <TextField
        fullWidth
        label={user ? "Nova Senha (deixe em branco para manter)" : "Senha"}
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        margin="normal"
        required={!user}
        helperText={!user && "Mínimo 6 caracteres"}
      />
      <TextField
        fullWidth
        select
        label="Função"
        value={formData.role}
        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
        margin="normal"
      >
        <MenuItem value="user">Usuário Comum</MenuItem>
        <MenuItem value="agent">Agente de Suporte</MenuItem>
        <MenuItem value="supervisor">Supervisor</MenuItem>
        <MenuItem value="admin">Administrador</MenuItem>
      </TextField>
      <FormControlLabel
        control={
          <Switch
            checked={formData.status === "active"}
            onChange={(e) =>
              setFormData({
                ...formData,
                status: e.target.checked ? "active" : "inactive",
              })
            }
          />
        }
        label="Usuário Ativo"
        sx={{ my: 2 }}
      />

      {(formData.role === "agent" || formData.role === "supervisor") &&
        departments && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
              Departamentos
            </Typography>
            <Typography
              variant="caption"
              color="textSecondary"
              display="block"
              gutterBottom
            >
              Selecione os departamentos que este usuário irá atender
            </Typography>
            <Box sx={{ mt: 2 }}>
              {departments.map((dept) => (
                <Box
                  key={dept.id}
                  sx={{
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={selectedDepartments.includes(dept.id)}
                        onChange={() => handleDepartmentToggle(dept.id)}
                      />
                    }
                    label={dept.name}
                  />
                  {selectedDepartments.includes(dept.id) && isSupervisor && (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={supervisorDepts.includes(dept.id)}
                          onChange={() => handleSupervisorToggle(dept.id)}
                          size="small"
                        />
                      }
                      label={
                        <Typography variant="caption">Supervisor</Typography>
                      }
                    />
                  )}
                </Box>
              ))}
            </Box>
            {selectedDepartments.length === 0 && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Este usuário não estará associado a nenhum departamento.
              </Alert>
            )}
          </>
        )}

      <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end", mt: 3 }}>
        <Button onClick={onCancel} variant="outlined">
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
        >
          {loading ? (
            <CircularProgress size={24} />
          ) : user ? (
            "Atualizar"
          ) : (
            "Criar"
          )}
        </Button>
      </Box>
    </Box>
  );
};

// ==================== HISTÓRICO DO USUÁRIO ====================
const UserHistoryDialog = ({ userId }) => {
  const [tabValue, setTabValue] = useState(0);
  const { data: history, isLoading } = useQuery({
    queryKey: ["user-history", userId],
    queryFn: async () => {
      const response = await api.get(`/admin/users/${userId}/history`);
      return response.data;
    },
  });

  if (isLoading)
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );

  const getStatusColor = (status) => {
    const colors = {
      open: "#f59e0b",
      in_progress: "#3b82f6",
      resolved: "#10b981",
      closed: "#64748b",
    };
    return colors[status] || "#64748b";
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
        <Tab
          label={`Tickets Criados (${history?.created_tickets?.length || 0})`}
        />
        <Tab
          label={`Tickets Atendidos (${history?.assigned_tickets?.length || 0})`}
        />
        <Tab label={`Atividades (${history?.activities?.length || 0})`} />
        <Tab label={`Departamentos (${history?.departments?.length || 0})`} />
      </Tabs>

      {tabValue === 0 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ticket</TableCell>
                <TableCell>Título</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Prioridade</TableCell>
                <TableCell>Departamento</TableCell>
                <TableCell>Data</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history?.created_tickets?.map((ticket) => (
                <TableRow key={ticket.ticket_number} hover>
                  <TableCell>
                    <Typography fontWeight={500}>
                      {ticket.ticket_number}
                    </Typography>
                  </TableCell>
                  <TableCell>{ticket.title}</TableCell>
                  <TableCell>
                    <Chip
                      label={ticket.status}
                      size="small"
                      sx={{
                        bgcolor: `${getStatusColor(ticket.status)}20`,
                        color: getStatusColor(ticket.status),
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ticket.priority}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{ticket.department_name || "-"}</TableCell>
                  <TableCell>
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {tabValue === 1 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ticket</TableCell>
                <TableCell>Título</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Solicitante</TableCell>
                <TableCell>Data Criação</TableCell>
                <TableCell>Data Resolução</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history?.assigned_tickets?.map((ticket) => (
                <TableRow key={ticket.ticket_number} hover>
                  <TableCell>
                    <Typography fontWeight={500}>
                      {ticket.ticket_number}
                    </Typography>
                  </TableCell>
                  <TableCell>{ticket.title}</TableCell>
                  <TableCell>
                    <Chip
                      label={ticket.status}
                      size="small"
                      sx={{
                        bgcolor: `${getStatusColor(ticket.status)}20`,
                        color: getStatusColor(ticket.status),
                      }}
                    />
                  </TableCell>
                  <TableCell>{ticket.created_by_name}</TableCell>
                  <TableCell>
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {ticket.resolved_at
                      ? new Date(ticket.resolved_at).toLocaleDateString()
                      : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {tabValue === 2 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ação</TableCell>
                <TableCell>Descrição</TableCell>
                <TableCell>IP</TableCell>
                <TableCell>Data/Hora</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history?.activities?.map((activity, index) => (
                <TableRow key={index} hover>
                  <TableCell>
                    <Chip
                      label={activity.action}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{activity.description}</TableCell>
                  <TableCell>{activity.ip_address || "-"}</TableCell>
                  <TableCell>
                    {new Date(activity.created_at).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {tabValue === 3 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Departamento</TableCell>
                <TableCell>Função</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history?.departments?.map((dept) => (
                <TableRow key={dept.id} hover>
                  <TableCell>
                    <Typography fontWeight={500}>{dept.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={dept.is_supervisor ? "Supervisor" : "Agente"}
                      size="small"
                      sx={{
                        bgcolor: dept.is_supervisor ? "#fee2e2" : "#d1fae5",
                        color: dept.is_supervisor ? "#dc2626" : "#10b981",
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

// ==================== LOADING SPINNER ====================
const LoadingSpinner = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="400px"
  >
    <CircularProgress sx={{ color: "#dc2626" }} />
  </Box>
);

export default UserManagement;
