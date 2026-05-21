// pages/admin/DepartmentManagement.js - Versão Profissional sem Grid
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
  useTheme,
  alpha,
  Fade,
  Zoom,
  Tooltip,
  Divider,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  Schedule as ScheduleIcon,
  SupervisorAccount as SupervisorIcon,
  Person as PersonIcon,
  Star as StarIcon,
  Save as SaveIcon,
  List as ListIcon,
  Business as BusinessIcon,
  Refresh as RefreshIcon,
  AccessTime as TimeIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckIcon,
  Close as CloseIcon,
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
  const theme = useTheme();
  const [openDialog, setOpenDialog] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({ name: "", description: "" });

  const queryClient = useQueryClient();

  const {
    data: departments,
    isLoading,
    refetch,
  } = useQuery({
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
      refetch();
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
      refetch();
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
      refetch();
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
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha("#dc2626", 0.1),
                  color: "#dc2626",
                  width: 48,
                  height: 48,
                }}
              >
                <BusinessIcon />
              </Avatar>
              <Box>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  sx={{ color: "#334155" }}
                >
                  Gestão de Departamentos
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b" }}>
                  Gerencie departamentos, equipes e horários de atendimento
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
              sx={{
                bgcolor: "#dc2626",
                "&:hover": { bgcolor: "#b91c1c" },
                px: 3,
                borderRadius: 2,
              }}
            >
              Novo Departamento
            </Button>
          </Box>
        </Paper>

        {/* Layout Principal - Flexbox 2 colunas */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {/* Lista de departamentos - Lado esquerdo */}
          <Box sx={{ flex: "1 1 320px", minWidth: 280 }}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 2,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  p: 2,
                  borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                  bgcolor: "#f8fafc",
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "#334155" }}
                >
                  Departamentos
                </Typography>
                <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                  {departments?.length || 0} departamentos cadastrados
                </Typography>
              </Box>

              <Box sx={{ maxHeight: 500, overflowY: "auto" }}>
                {departments?.map((dept, index) => (
                  <Zoom
                    in
                    key={dept.id}
                    style={{ transitionDelay: `${index * 50}ms` }}
                  >
                    <Box
                      sx={{
                        cursor: "pointer",
                        borderBottom: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                        bgcolor:
                          selectedDept?.id === dept.id
                            ? alpha("#dc2626", 0.05)
                            : "transparent",
                        transition: "all 0.2s",
                        "&:hover": { bgcolor: alpha("#dc2626", 0.03) },
                      }}
                      onClick={() => handleSelectDepartment(dept)}
                    >
                      <Box
                        sx={{
                          p: 2,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <Avatar
                            sx={{
                              width: 40,
                              height: 40,
                              bgcolor:
                                selectedDept?.id === dept.id
                                  ? alpha("#dc2626", 0.1)
                                  : alpha("#94a3b8", 0.1),
                              color:
                                selectedDept?.id === dept.id
                                  ? "#dc2626"
                                  : "#64748b",
                            }}
                          >
                            {dept.name?.charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography
                              fontWeight={600}
                              sx={{ color: "#334155" }}
                            >
                              {dept.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "#94a3b8" }}
                            >
                              {dept.description || "Sem descrição"}
                            </Typography>
                          </Box>
                        </Box>
                        <Box>
                          <Tooltip title="Editar">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenDialog(dept);
                              }}
                              sx={{ color: "#64748b" }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Excluir">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`Excluir ${dept.name}?`)) {
                                  deleteMutation.mutate(dept.id);
                                }
                              }}
                              sx={{ color: "#dc2626" }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </Box>
                  </Zoom>
                ))}
              </Box>
            </Paper>
          </Box>

          {/* Detalhes do departamento - Lado direito com Tabs */}
          <Box sx={{ flex: "2 1 500px", minWidth: 400 }}>
            {selectedDept ? (
              <Fade in>
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 2,
                    border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                    overflow: "hidden",
                  }}
                >
                  {/* Cabeçalho com métricas */}
                  <Box
                    sx={{
                      p: 2.5,
                      bgcolor: "#f8fafc",
                      borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: 2,
                      }}
                    >
                      <Box>
                        <Typography
                          variant="h5"
                          fontWeight={700}
                          sx={{ color: "#334155" }}
                        >
                          {selectedDept.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                          {selectedDept.description || "Sem descrição"}
                        </Typography>
                      </Box>
                      <Chip
                        icon={<BusinessIcon />}
                        label={`ID: ${selectedDept.id}`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>

                    {/* Métricas resumidas */}
                    {metrics && (
                      <Box
                        sx={{
                          display: "flex",
                          gap: 3,
                          mt: 2,
                          pt: 2,
                          borderTop: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{ color: "#94a3b8" }}
                          >
                            Total Tickets
                          </Typography>
                          <Typography
                            variant="h5"
                            fontWeight={700}
                            sx={{ color: "#334155" }}
                          >
                            {metrics.metrics?.total_tickets || 0}
                          </Typography>
                        </Box>
                        <Divider orientation="vertical" flexItem />
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{ color: "#94a3b8" }}
                          >
                            Abertos
                          </Typography>
                          <Typography
                            variant="h5"
                            fontWeight={700}
                            sx={{ color: "#f59e0b" }}
                          >
                            {metrics.metrics?.open_tickets || 0}
                          </Typography>
                        </Box>
                        <Divider orientation="vertical" flexItem />
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{ color: "#94a3b8" }}
                          >
                            Tempo Médio
                          </Typography>
                          <Typography
                            variant="h5"
                            fontWeight={700}
                            sx={{ color: "#10b981" }}
                          >
                            {metrics.metrics?.avg_resolution_hours?.toFixed(
                              1,
                            ) || 0}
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
                    sx={{
                      px: 2,
                      pt: 1,
                      borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                      "& .MuiTab-root.Mui-selected": { color: "#dc2626" },
                      "& .MuiTabs-indicator": { backgroundColor: "#dc2626" },
                    }}
                  >
                    <Tab
                      icon={<PeopleIcon />}
                      iconPosition="start"
                      label="Membros"
                    />
                    <Tab
                      icon={<ScheduleIcon />}
                      iconPosition="start"
                      label="Horário Comercial"
                    />
                  </Tabs>

                  <Box sx={{ p: 2.5 }}>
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
              </Fade>
            ) : (
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: "center",
                  borderRadius: 2,
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                  bgcolor: "#f8fafc",
                }}
              >
                <ListIcon sx={{ fontSize: 64, color: "#cbd5e1", mb: 2 }} />
                <Typography variant="h6" sx={{ color: "#64748b", mb: 1 }}>
                  Nenhum departamento selecionado
                </Typography>
                <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                  Clique em um departamento à esquerda para visualizar os
                  detalhes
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
          <DialogTitle
            sx={{
              bgcolor: "#f8fafc",
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155" }}>
              {editingDept ? "Editar Departamento" : "Novo Departamento"}
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Nome do Departamento"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              margin="normal"
              required
              placeholder="Ex: Suporte Técnico"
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
              placeholder="Descreva a responsabilidade deste departamento..."
            />
          </DialogContent>
          <DialogActions
            sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
          >
            <Button
              onClick={handleCloseDialog}
              variant="outlined"
              sx={{ borderColor: "#cbd5e1", color: "#64748b" }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={!formData.name}
              sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
            >
              {editingDept ? "Atualizar" : "Criar"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Fade>
  );
};

// ==================== COMPONENTE DE MEMBROS ====================
const DepartmentMembers = ({ departmentId, departmentName }) => {
  const theme = useTheme();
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
        {
          is_supervisor: isSupervisor,
        },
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

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );
  }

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
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
        <Card sx={{ flex: "1 1 120px", bgcolor: "#f8fafc", borderRadius: 2 }}>
          <CardContent sx={{ textAlign: "center" }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Total
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ color: "#334155" }}>
              {stats.total}
            </Typography>
          </CardContent>
        </Card>
        <Card
          sx={{
            flex: "1 1 120px",
            bgcolor: alpha("#dc2626", 0.05),
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ textAlign: "center" }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Supervisores
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ color: "#dc2626" }}>
              {stats.supervisors}
            </Typography>
          </CardContent>
        </Card>
        <Card
          sx={{
            flex: "1 1 120px",
            bgcolor: alpha("#10b981", 0.05),
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ textAlign: "center" }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Agentes
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ color: "#10b981" }}>
              {stats.agents}
            </Typography>
          </CardContent>
        </Card>
        <Card
          sx={{
            flex: "1 1 120px",
            bgcolor: alpha("#f59e0b", 0.05),
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ textAlign: "center" }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Tickets Ativos
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ color: "#f59e0b" }}>
              {stats.activeTickets}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
        <strong>Auto-atribuição:</strong> Tickets são atribuídos ao agente com
        menos tickets ativos.
        {stats.agents === 0 && (
          <span style={{ color: "#dc2626", display: "block", marginTop: 4 }}>
            ⚠️ Adicione agentes para auto-atribuição!
          </span>
        )}
      </Alert>

      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
          size="small"
          disabled={availableAgents.length === 0}
          sx={{
            bgcolor: "#dc2626",
            "&:hover": { bgcolor: "#b91c1c" },
            borderRadius: 2,
          }}
        >
          Adicionar Membro
        </Button>
      </Box>

      {members.length === 0 ? (
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          Nenhum membro neste departamento.
        </Alert>
      ) : (
        <>
          {/* Supervisores */}
          {supervisors.length > 0 && (
            <>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                sx={{
                  mt: 2,
                  mb: 1.5,
                  color: "#dc2626",
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <SupervisorIcon sx={{ fontSize: 18 }} /> Supervisores (
                {supervisors.length})
              </Typography>
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                  borderRadius: 2,
                }}
              >
                <Table size="small">
                  <TableHead sx={{ bgcolor: "#f8fafc" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Membro</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Tickets</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Ações
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {supervisors.map((member) => (
                      <TableRow key={member.id} hover>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Avatar
                              sx={{ width: 32, height: 32, bgcolor: "#dc2626" }}
                            >
                              {member.name?.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography variant="body2" fontWeight={500}>
                              {member.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={member.active_tickets || 0}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Remover supervisor">
                            <IconButton
                              size="small"
                              onClick={() =>
                                updateSupervisorMutation.mutate({
                                  userId: member.id,
                                  isSupervisor: false,
                                })
                              }
                            >
                              <StarIcon
                                sx={{ color: "#f59e0b", fontSize: 18 }}
                              />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Remover membro">
                            <IconButton
                              size="small"
                              onClick={() => {
                                if (window.confirm(`Remover ${member.name}?`))
                                  removeMemberMutation.mutate(member.id);
                              }}
                            >
                              <DeleteIcon
                                sx={{ color: "#dc2626", fontSize: 18 }}
                              />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {/* Agentes */}
          {agents.length > 0 && (
            <>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                sx={{
                  mt: 3,
                  mb: 1.5,
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <PersonIcon sx={{ fontSize: 18 }} /> Agentes ({agents.length})
              </Typography>
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                  borderRadius: 2,
                }}
              >
                <Table size="small">
                  <TableHead sx={{ bgcolor: "#f8fafc" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Agente</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Tickets</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Ações
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {agents.map((member) => (
                      <TableRow key={member.id} hover>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Avatar
                              sx={{ width: 32, height: 32, bgcolor: "#64748b" }}
                            >
                              {member.name?.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography variant="body2" fontWeight={500}>
                              {member.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={member.active_tickets || 0}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Tornar supervisor">
                            <IconButton
                              size="small"
                              onClick={() =>
                                updateSupervisorMutation.mutate({
                                  userId: member.id,
                                  isSupervisor: true,
                                })
                              }
                            >
                              <SupervisorIcon
                                sx={{ color: "#f59e0b", fontSize: 18 }}
                              />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Remover membro">
                            <IconButton
                              size="small"
                              onClick={() => {
                                if (window.confirm(`Remover ${member.name}?`))
                                  removeMemberMutation.mutate(member.id);
                              }}
                            >
                              <DeleteIcon
                                sx={{ color: "#dc2626", fontSize: 18 }}
                              />
                            </IconButton>
                          </Tooltip>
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
        <DialogTitle
          sx={{
            bgcolor: "#f8fafc",
            borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Adicionar Membro
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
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
                      <Typography variant="caption" sx={{ color: "#94a3b8" }}>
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
        <DialogActions
          sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
        >
          <Button onClick={handleCloseDialog} variant="outlined">
            Cancelar
          </Button>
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
  const theme = useTheme();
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

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );
  }

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
        <strong>Horário comercial</strong> - Usado para cálculo do SLA. Fora do
        horário, o tempo não é contabilizado.
      </Alert>

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{ border: `1px solid ${alpha("#e2e8f0", 0.8)}`, borderRadius: 2 }}
      >
        <Table size="small">
          <TableHead sx={{ bgcolor: "#f8fafc" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Dia</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                Ativo
              </TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Início</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Fim</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {daysOfWeek.map((day) => (
              <TableRow key={day.id}>
                <TableCell>
                  <Typography fontWeight={500} sx={{ color: "#334155" }}>
                    {day.name}
                  </Typography>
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

      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={() => updateMutation.mutate(businessHours)}
          disabled={updateMutation.isPending}
          sx={{
            bgcolor: "#dc2626",
            "&:hover": { bgcolor: "#b91c1c" },
            borderRadius: 2,
          }}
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
