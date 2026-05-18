// DepartmentManagement.js - Versão com Tabs (sem clicar no departamento)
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
  IconButton,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  MenuItem,
  Avatar,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingIcon,
  SupervisorAccount as SupervisorIcon,
  Person as PersonIcon,
  Star as StarIcon,
  Save as SaveIcon,
  List as ListIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

const daysOfWeek = [
  { id: 0, name: "Domingo", short: "Dom" },
  { id: 1, name: "Segunda-feira", short: "Seg" },
  { id: 2, name: "Terça-feira", short: "Ter" },
  { id: 3, name: "Quarta-feira", short: "Qua" },
  { id: 4, name: "Quinta-feira", short: "Qui" },
  { id: 5, name: "Sexta-feira", short: "Sex" },
  { id: 6, name: "Sábado", short: "Sáb" },
];

// ==================== COMPONENTE PRINCIPAL ====================
const DepartmentManagement = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({ name: "", description: "" });

  const queryClient = useQueryClient();

  const { data: departments, isLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const response = await api.get("/departments");
      return response.data;
    },
  });

  const { data: metrics } = useQuery({
    queryKey: ["dept-metrics", selectedDept?.id],
    queryFn: async () => {
      if (!selectedDept?.id) return null;
      const response = await api.get(
        `/admin/departments/${selectedDept.id}/metrics`,
      );
      return response.data;
    },
    enabled: !!selectedDept?.id,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/departments", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["departments"]);
      toast.success("Departamento criado com sucesso");
      handleCloseDialog();
    },
    onError: () => toast.error("Erro ao criar departamento"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/departments/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["departments"]);
      toast.success("Departamento atualizado com sucesso");
      handleCloseDialog();
    },
    onError: () => toast.error("Erro ao atualizar departamento"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/departments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["departments"]);
      if (selectedDept?.id === selectedDept?.id) {
        setSelectedDept(null);
        setActiveTab(0);
      }
      toast.success("Departamento excluído com sucesso");
    },
    onError: () => toast.error("Erro ao excluir departamento"),
  });

  const handleOpenDialog = (dept = null) => {
    if (dept) {
      setEditingDept(dept);
      setFormData({ name: dept.name, description: dept.description || "" });
    } else {
      setEditingDept(null);
      setFormData({ name: "", description: "" });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingDept(null);
    setFormData({ name: "", description: "" });
  };

  const handleSubmit = () => {
    if (editingDept) {
      updateMutation.mutate({ id: editingDept.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleSelectDepartment = (dept) => {
    setSelectedDept(dept);
    setActiveTab(0);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Gestão de Departamentos
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4}>
        Gerencie departamentos, equipes e horários de atendimento
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Lista de departamentos - Lado esquerdo */}
        <Box sx={{ flex: "1 1 35%" }}>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h6" fontWeight={600}>
                Departamentos
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
                size="small"
                sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
              >
                Novo
              </Button>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Departamento</TableCell>
                    <TableCell align="right">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {departments?.map((dept) => (
                    <TableRow
                      key={dept.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        bgcolor:
                          selectedDept?.id === dept.id ? "#fee2e2" : "inherit",
                        "&:hover": { bgcolor: "#fef3c7" },
                      }}
                      onClick={() => handleSelectDepartment(dept)}
                    >
                      <TableCell>
                        <Typography fontWeight={500}>{dept.name}</Typography>
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          display="block"
                        >
                          {dept.description || "Sem descrição"}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDialog(dept);
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Excluir ${dept.name}?`)) {
                              deleteMutation.mutate(dept.id);
                            }
                          }}
                        >
                          <DeleteIcon
                            fontSize="small"
                            sx={{ color: "#dc2626" }}
                          />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>

        {/* Detalhes do departamento - Lado direito com Tabs */}
        <Box sx={{ flex: "1 1 60%" }}>
          {selectedDept ? (
            <Paper sx={{ borderRadius: 2, overflow: "hidden" }}>
              {/* Cabeçalho com métricas */}
              <Box
                sx={{
                  p: 2,
                  bgcolor: "#f8fafc",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <Typography variant="h6" fontWeight={600}>
                  {selectedDept.name}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {selectedDept.description || "Sem descrição"}
                </Typography>

                {/* Métricas resumidas */}
                {metrics && (
                  <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                    <Box>
                      <Typography variant="caption" color="textSecondary">
                        Total Tickets
                      </Typography>
                      <Typography variant="h6" fontWeight={700}>
                        {metrics.metrics?.total_tickets || 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="textSecondary">
                        Abertos
                      </Typography>
                      <Typography variant="h6" fontWeight={700} color="#f59e0b">
                        {metrics.metrics?.open_tickets || 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="textSecondary">
                        Tempo Médio
                      </Typography>
                      <Typography variant="h6" fontWeight={700}>
                        {metrics.metrics?.avg_resolution_hours?.toFixed(1) || 0}
                        h
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Box>

              {/* Tabs */}
              <Tabs
                value={activeTab}
                onChange={(e, v) => setActiveTab(v)}
                sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}
              >
                <Tab icon={<PeopleIcon />} label="Membros" />
                <Tab icon={<ScheduleIcon />} label="Horário Comercial" />
              </Tabs>

              <Box sx={{ p: 2 }}>
                {activeTab === 0 && (
                  <DepartmentMembers
                    departmentId={selectedDept.id}
                    departmentName={selectedDept.name}
                  />
                )}
                {activeTab === 1 && (
                  <BusinessHoursConfig
                    departmentId={selectedDept.id}
                    departmentName={selectedDept.name}
                  />
                )}
              </Box>
            </Paper>
          ) : (
            <Paper sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
              <ListIcon sx={{ fontSize: 48, color: "#cbd5e1", mb: 2 }} />
              <Typography variant="h6" color="textSecondary">
                Selecione um departamento
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Clique em um departamento à esquerda para ver os detalhes
              </Typography>
            </Paper>
          )}
        </Box>
      </Box>

      {/* Dialog de formulário */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingDept ? "Editar Departamento" : "Novo Departamento"}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Nome do Departamento"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Descrição"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            margin="normal"
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
          >
            {editingDept ? "Atualizar" : "Criar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ==================== COMPONENTE DE MEMBROS ====================
const DepartmentMembers = ({ departmentId, departmentName }) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSupervisor, setIsSupervisor] = useState(false);
  const queryClient = useQueryClient();

  const {
    data: membersData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["dept-members", departmentId],
    queryFn: async () => {
      const response = await api.get(
        `/admin/departments/${departmentId}/members`,
      );
      return response.data;
    },
    enabled: !!departmentId,
  });

  const addMemberMutation = useMutation({
    mutationFn: async (data) => {
      await api.post(`/admin/departments/${departmentId}/members`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-members", departmentId]);
      toast.success("Membro adicionado com sucesso");
      handleCloseDialog();
      refetch();
    },
    onError: () => toast.error("Erro ao adicionar membro"),
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (userId) => {
      await api.delete(`/admin/departments/${departmentId}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-members", departmentId]);
      toast.success("Membro removido com sucesso");
      refetch();
    },
    onError: () => toast.error("Erro ao remover membro"),
  });

  const updateSupervisorMutation = useMutation({
    mutationFn: async ({ userId, isSupervisor }) => {
      await api.put(
        `/admin/departments/${departmentId}/members/${userId}/supervisor`,
        { is_supervisor: isSupervisor },
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-members", departmentId]);
      toast.success("Status atualizado");
      refetch();
    },
    onError: () => toast.error("Erro ao atualizar status"),
  });

  const handleOpenDialog = () => {
    setSelectedUser(null);
    setIsSupervisor(false);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
    setIsSupervisor(false);
  };

  const handleAddMember = () => {
    if (selectedUser) {
      addMemberMutation.mutate({
        user_id: selectedUser,
        is_supervisor: isSupervisor,
      });
    }
  };

  if (isLoading)
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );

  const members = membersData?.members || [];
  const availableAgents = membersData?.available_agents || [];
  const supervisors = members.filter(
    (m) => m.is_supervisor === 1 || m.is_supervisor === true,
  );
  const agents = members.filter(
    (m) =>
      m.is_supervisor !== 1 && m.is_supervisor !== true && m.role === "agent",
  );

  const stats = {
    total: members.length,
    supervisors: supervisors.length,
    agents: agents.length,
    activeTickets: members.reduce(
      (sum, m) => sum + (parseInt(m.active_tickets) || 0),
      0,
    ),
  };

  return (
    <Box>
      {/* Estatísticas rápidas */}
      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <Card sx={{ flex: 1, bgcolor: "#f8fafc" }}>
          <CardContent>
            <Typography variant="body2" color="textSecondary">
              Total
            </Typography>
            <Typography variant="h5" fontWeight={700}>
              {stats.total}
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, bgcolor: "#fee2e2" }}>
          <CardContent>
            <Typography variant="body2" color="textSecondary">
              Supervisores
            </Typography>
            <Typography variant="h5" fontWeight={700} color="#dc2626">
              {stats.supervisors}
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, bgcolor: "#d1fae5" }}>
          <CardContent>
            <Typography variant="body2" color="textSecondary">
              Agentes
            </Typography>
            <Typography variant="h5" fontWeight={700} color="#10b981">
              {stats.agents}
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, bgcolor: "#fef3c7" }}>
          <CardContent>
            <Typography variant="body2" color="textSecondary">
              Tickets Ativos
            </Typography>
            <Typography variant="h5" fontWeight={700} color="#f59e0b">
              {stats.activeTickets}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      <Alert severity="info" sx={{ mb: 2 }}>
        <strong>Auto-atribuição:</strong> Tickets são atribuídos ao agente com
        menos tickets ativos.
        {stats.agents === 0 && (
          <span style={{ color: "#dc2626", display: "block" }}>
            ⚠️ Adicione agentes para auto-atribuição!
          </span>
        )}
      </Alert>

      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
          size="small"
          disabled={availableAgents.length === 0}
          sx={{ bgcolor: "#dc2626" }}
        >
          Adicionar Membro
        </Button>
      </Box>

      {members.length === 0 ? (
        <Alert severity="warning">Nenhum membro neste departamento.</Alert>
      ) : (
        <>
          {supervisors.length > 0 && (
            <>
              <Typography
                variant="subtitle2"
                fontWeight={600}
                sx={{ mt: 1, mb: 1, color: "#dc2626" }}
              >
                <SupervisorIcon
                  sx={{ fontSize: 16, mr: 0.5, verticalAlign: "middle" }}
                />{" "}
                Supervisores
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Membro</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Tickets</TableCell>
                      <TableCell align="right">Ações</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {supervisors.map((member) => (
                      <TableRow key={member.id} hover>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Avatar
                              sx={{ width: 32, height: 32, bgcolor: "#dc2626" }}
                            >
                              {member.name?.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" fontWeight={500}>
                              {member.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={`${member.active_tickets || 0}`}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() =>
                              updateSupervisorMutation.mutate({
                                userId: member.id,
                                isSupervisor: false,
                              })
                            }
                          >
                            <StarIcon sx={{ color: "#f59e0b" }} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => {
                              if (window.confirm(`Remover ${member.name}?`))
                                removeMemberMutation.mutate(member.id);
                            }}
                          >
                            <DeleteIcon sx={{ color: "#dc2626" }} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {agents.length > 0 && (
            <>
              <Typography
                variant="subtitle2"
                fontWeight={600}
                sx={{ mt: 2, mb: 1, color: "#64748b" }}
              >
                <PersonIcon
                  sx={{ fontSize: 16, mr: 0.5, verticalAlign: "middle" }}
                />{" "}
                Agentes
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Agente</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Tickets</TableCell>
                      <TableCell align="right">Ações</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {agents.map((member) => (
                      <TableRow key={member.id} hover>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Avatar
                              sx={{ width: 32, height: 32, bgcolor: "#64748b" }}
                            >
                              {member.name?.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" fontWeight={500}>
                              {member.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={`${member.active_tickets || 0}`}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() =>
                              updateSupervisorMutation.mutate({
                                userId: member.id,
                                isSupervisor: true,
                              })
                            }
                          >
                            <SupervisorIcon sx={{ color: "#f59e0b" }} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => {
                              if (window.confirm(`Remover ${member.name}?`))
                                removeMemberMutation.mutate(member.id);
                            }}
                          >
                            <DeleteIcon sx={{ color: "#dc2626" }} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </>
      )}

      {/* Dialog Adicionar Membro */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Adicionar Membro</DialogTitle>
        <DialogContent>
          {availableAgents.length === 0 ? (
            <Alert severity="warning">
              Não há agentes disponíveis.{" "}
              <Button
                size="small"
                onClick={() => (window.location.href = "/admin/users")}
              >
                Criar usuário
              </Button>
            </Alert>
          ) : (
            <>
              <TextField
                select
                fullWidth
                label="Selecione um usuário"
                value={selectedUser || ""}
                onChange={(e) => setSelectedUser(e.target.value)}
                margin="normal"
              >
                {availableAgents.map((agent) => (
                  <MenuItem key={agent.id} value={agent.id}>
                    <Box>
                      <Typography variant="body2">{agent.name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {agent.email} -{" "}
                        {agent.role === "supervisor" ? "Supervisor" : "Agente"}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
              <Box sx={{ mt: 2, p: 2, bgcolor: "#f8fafc", borderRadius: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isSupervisor}
                      onChange={(e) => setIsSupervisor(e.target.checked)}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc2626",
                        },
                      }}
                    />
                  }
                  label={isSupervisor ? "✓ Supervisor" : "Agente"}
                />
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button
            onClick={handleAddMember}
            variant="contained"
            disabled={!selectedUser}
            sx={{ bgcolor: "#dc2626" }}
          >
            Adicionar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ==================== COMPONENTE DE HORÁRIO COMERCIAL ====================
const BusinessHoursConfig = ({ departmentId, departmentName }) => {
  const [businessHours, setBusinessHours] = useState({});
  const queryClient = useQueryClient();

  const { data: department, isLoading } = useQuery({
    queryKey: ["department", departmentId],
    queryFn: async () => {
      const response = await api.get(`/departments/${departmentId}`);
      return response.data;
    },
  });

  React.useEffect(() => {
    if (department?.business_hours) {
      setBusinessHours(department.business_hours);
    } else {
      const defaultHours = {};
      daysOfWeek.forEach((day) => {
        defaultHours[day.id] = {
          enabled: day.id >= 1 && day.id <= 5,
          start: "09:00",
          end: "18:00",
        };
      });
      setBusinessHours(defaultHours);
    }
  }, [department]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await api.put(`/admin/departments/${departmentId}/business-hours`, {
        business_hours: data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["department", departmentId]);
      toast.success("Horário comercial atualizado");
    },
    onError: () => toast.error("Erro ao atualizar"),
  });

  const handleChange = (dayId, field, value) => {
    setBusinessHours((prev) => ({
      ...prev,
      [dayId]: { ...prev[dayId], [field]: value },
    }));
  };

  if (isLoading)
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 2 }}>
        Horário comercial usado para cálculo do SLA. Fora do horário, o tempo
        não é contabilizado.
      </Alert>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Dia</TableCell>
              <TableCell align="center">Ativo</TableCell>
              <TableCell>Início</TableCell>
              <TableCell>Fim</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {daysOfWeek.map((day) => (
              <TableRow key={day.id}>
                <TableCell>
                  <Typography fontWeight={500}>{day.name}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Switch
                    checked={businessHours[day.id]?.enabled || false}
                    onChange={(e) =>
                      handleChange(day.id, "enabled", e.target.checked)
                    }
                    sx={{
                      "& .MuiSwitch-switchBase.Mui-checked": {
                        color: "#dc2626",
                      },
                    }}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    type="time"
                    size="small"
                    value={businessHours[day.id]?.start || "09:00"}
                    onChange={(e) =>
                      handleChange(day.id, "start", e.target.value)
                    }
                    disabled={!businessHours[day.id]?.enabled}
                    sx={{ width: 120 }}
                    InputLabelProps={{ shrink: true }}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    type="time"
                    size="small"
                    value={businessHours[day.id]?.end || "18:00"}
                    onChange={(e) =>
                      handleChange(day.id, "end", e.target.value)
                    }
                    disabled={!businessHours[day.id]?.enabled}
                    sx={{ width: 120 }}
                    InputLabelProps={{ shrink: true }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box display="flex" justifyContent="flex-end" mt={3}>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={() => updateMutation.mutate(businessHours)}
          disabled={updateMutation.isPending}
          sx={{ bgcolor: "#dc2626" }}
        >
          {updateMutation.isPending ? (
            <CircularProgress size={24} />
          ) : (
            "Salvar Horários"
          )}
        </Button>
      </Box>
    </Box>
  );
};

export default DepartmentManagement;
