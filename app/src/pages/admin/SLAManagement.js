// pages/admin/SLAManagement.js - Versão com Edição por Modal e Dados Dinâmicos
import React, { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  alpha,
  Fade,
  Zoom,
} from "@mui/material";
import {
  Save as SaveIcon,
  Warning as WarningIcon,
  AccessTime as TimeIcon,
  Notifications as NotifyIcon,
  ExpandMore as ExpandMoreIcon,
  Restore as RestoreIcon,
  TrendingUp as TrendingIcon,
  Timer as TimerIcon,
  Schedule as ScheduleIcon,
  Edit as EditIcon,
  Close as CloseIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../services/api";

const SLAManagement = () => {
  const theme = useTheme();
  const [slaPolicies, setSlaPolicies] = useState({});
  const [editingPriority, setEditingPriority] = useState(null);
  const [editFormData, setEditFormData] = useState({
    response_hours: 0,
    resolution_hours: 0,
    escalation_hours: 0,
    notify_before_minutes: 60,
    max_escalation_level: 3,
  });
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [globalSettings, setGlobalSettings] = useState({
    auto_escalation: true,
    notify_on_breach: true,
    notify_before_minutes: 60,
    working_days_only: true,
    exclude_weekends: true,
    breach_actions: ["notify_manager", "increase_priority"],
  });
  const queryClient = useQueryClient();

  // Buscar políticas SLA
  const { data: policies, isLoading } = useQuery({
    queryKey: ["sla-policies"],
    queryFn: async () => {
      const response = await api.get("/sla");
      const policiesData = {};
      response.data.forEach((policy) => {
        policiesData[policy.priority] = policy;
      });
      setSlaPolicies(policiesData);
      return policiesData;
    },
  });

  // Buscar configurações globais
  const { data: settings } = useQuery({
    queryKey: ["sla-settings"],
    queryFn: async () => {
      try {
        const response = await api.get("/settings");
        if (response.data.sla) {
          setGlobalSettings((prev) => ({ ...prev, ...response.data.sla }));
        }
        return response.data.sla;
      } catch (error) {
        return null;
      }
    },
  });

  const updateSLAMutation = useMutation({
    mutationFn: async ({ priority, data }) => {
      const response = await api.put(`/sla/${priority}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["sla-policies"]);
      toast.success("Política SLA atualizada com sucesso");
      setOpenEditDialog(false);
      setEditingPriority(null);
    },
    onError: () => toast.error("Erro ao atualizar política SLA"),
  });

  const updateGlobalSettingsMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/settings", { sla: data });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Configurações globais atualizadas");
    },
    onError: () => toast.error("Erro ao atualizar configurações"),
  });

  const resetToDefaultMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post("/sla/reset-defaults");
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(["sla-policies"]);
      toast.success("Configurações restauradas para o padrão");
      if (data.policies) {
        const policiesData = {};
        data.policies.forEach((policy) => {
          policiesData[policy.priority] = policy;
        });
        setSlaPolicies(policiesData);
      }
    },
    onError: () => toast.error("Erro ao restaurar configurações"),
  });

  const handleGlobalChange = (field, value) => {
    setGlobalSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveGlobal = () => {
    updateGlobalSettingsMutation.mutate(globalSettings);
  };

  const handleResetDefaults = () => {
    if (
      window.confirm(
        "Tem certeza que deseja restaurar todas as configurações SLA para os valores padrão?",
      )
    ) {
      resetToDefaultMutation.mutate();
    }
  };

  const handleOpenEditDialog = (priority) => {
    const policy = slaPolicies[priority] || {};
    setEditingPriority(priority);
    setEditFormData({
      response_hours: policy.response_hours || 0,
      resolution_hours: policy.resolution_hours || 0,
      escalation_hours: policy.escalation_hours || 0,
      notify_before_minutes: policy.notify_before_minutes || 60,
      max_escalation_level: policy.max_escalation_level || 3,
    });
    setOpenEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (editingPriority) {
      updateSLAMutation.mutate({
        priority: editingPriority,
        data: editFormData,
      });
    }
  };

  const handleCloseDialog = () => {
    setOpenEditDialog(false);
    setEditingPriority(null);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: "#dc2626",
      high: "#f97316",
      medium: "#eab308",
      low: "#10b981",
    };
    return colors[priority];
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      urgent: "Urgente",
      high: "Alta",
      medium: "Média",
      low: "Baixa",
    };
    return labels[priority];
  };

  const getPriorityIcon = (priority) => {
    const icons = {
      urgent: <WarningIcon sx={{ color: "#dc2626" }} />,
      high: <TrendingIcon sx={{ color: "#f97316" }} />,
      medium: <TimeIcon sx={{ color: "#eab308" }} />,
      low: <TimerIcon sx={{ color: "#10b981" }} />,
    };
    return icons[priority];
  };

  const formatHours = (hours) => {
    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      if (remainingHours === 0) return `${days} dia${days > 1 ? "s" : ""}`;
      return `${days}d ${remainingHours}h`;
    }
    return `${hours} hora${hours !== 1 ? "s" : ""}`;
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );
  }

  const priorities = ["urgent", "high", "medium", "low"];

  // Dados para tabela de referência (vindos da API)
  const referenceData = priorities.map((priority) => ({
    priority,
    label: getPriorityLabel(priority),
    color: getPriorityColor(priority),
    response_hours: slaPolicies[priority]?.response_hours || 0,
    resolution_hours: slaPolicies[priority]?.resolution_hours || 0,
    escalation_hours: slaPolicies[priority]?.escalation_hours || 0,
    notify_before_minutes: slaPolicies[priority]?.notify_before_minutes || 60,
  }));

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
                <ScheduleIcon />
              </Avatar>
              <Box>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  sx={{ color: "#334155" }}
                >
                  Configurações de SLA
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b" }}>
                  Gerencie as políticas de nível de serviço para cada prioridade
                </Typography>
              </Box>
            </Box>
            <Tooltip title="Restaurar configurações padrão">
              <Button
                variant="outlined"
                startIcon={<RestoreIcon />}
                onClick={handleResetDefaults}
                sx={{
                  borderColor: "#dc2626",
                  color: "#dc2626",
                  "&:hover": {
                    borderColor: "#b91c1c",
                    bgcolor: alpha("#dc2626", 0.05),
                  },
                }}
              >
                Restaurar Padrão
              </Button>
            </Tooltip>
          </Box>
        </Paper>

        {/* Alertas */}
        <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ScheduleIcon />
            <Typography variant="body2">
              As políticas SLA definem o tempo máximo para primeira resposta e
              resolução dos tickets. Clique no botão <strong>"Editar"</strong>{" "}
              em cada prioridade para modificar os valores.
            </Typography>
          </Box>
        </Alert>

        {/* Configurações Globais */}
        <Accordion
          defaultExpanded
          sx={{
            mb: 3,
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            "&:before": { display: "none" },
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            sx={{ bgcolor: "#f8fafc", borderRadius: 2 }}
          >
            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155" }}>
              Configurações Globais de SLA
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 3 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              <Box sx={{ flex: "1 1 280px", minWidth: 240 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={globalSettings.auto_escalation}
                      onChange={(e) =>
                        handleGlobalChange("auto_escalation", e.target.checked)
                      }
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc2626",
                        },
                      }}
                    />
                  }
                  label={
                    <Box>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        sx={{ color: "#334155" }}
                      >
                        Auto-escalonamento
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                        Escalonar automaticamente tickets vencidos
                      </Typography>
                    </Box>
                  }
                />
              </Box>
              <Box sx={{ flex: "1 1 280px", minWidth: 240 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={globalSettings.notify_on_breach}
                      onChange={(e) =>
                        handleGlobalChange("notify_on_breach", e.target.checked)
                      }
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc2626",
                        },
                      }}
                    />
                  }
                  label={
                    <Box>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        sx={{ color: "#334155" }}
                      >
                        Notificar violações
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                        Enviar emails quando SLA for violado
                      </Typography>
                    </Box>
                  }
                />
              </Box>
              <Box sx={{ flex: "1 1 280px", minWidth: 240 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={globalSettings.working_days_only}
                      onChange={(e) =>
                        handleGlobalChange(
                          "working_days_only",
                          e.target.checked,
                        )
                      }
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc2626",
                        },
                      }}
                    />
                  }
                  label={
                    <Box>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        sx={{ color: "#334155" }}
                      >
                        Apenas dias úteis
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                        Calcular SLA apenas em dias úteis
                      </Typography>
                    </Box>
                  }
                />
              </Box>
              <Box sx={{ flex: "1 1 280px", minWidth: 240 }}>
                <TextField
                  fullWidth
                  label="Notificar antes (minutos)"
                  type="number"
                  value={globalSettings.notify_before_minutes}
                  onChange={(e) =>
                    handleGlobalChange(
                      "notify_before_minutes",
                      parseInt(e.target.value),
                    )
                  }
                  InputProps={{
                    inputProps: { min: 0, step: 15 },
                    startAdornment: (
                      <NotifyIcon sx={{ mr: 1, color: "#94a3b8" }} />
                    ),
                  }}
                  helperText="Minutos antes do vencimento"
                  size="small"
                />
              </Box>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveGlobal}
                disabled={updateGlobalSettingsMutation.isPending}
                sx={{
                  bgcolor: "#dc2626",
                  "&:hover": { bgcolor: "#b91c1c" },
                  borderRadius: 2,
                }}
              >
                {updateGlobalSettingsMutation.isPending ? (
                  <CircularProgress size={24} />
                ) : (
                  "Salvar Configurações Globais"
                )}
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Políticas por Prioridade - Cards somente leitura com botão editar */}
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ color: "#334155", mb: 2 }}
        >
          Políticas por Prioridade
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {priorities.map((priority, index) => {
            const policy = slaPolicies[priority] || {};
            return (
              <Zoom
                in
                key={priority}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <Card
                  elevation={0}
                  sx={{
                    flex: "1 1 280px",
                    minWidth: 280,
                    borderRadius: 2,
                    border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                    borderTop: `4px solid ${getPriorityColor(priority)}`,
                    transition: "transform 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: theme.shadows[4],
                    },
                    position: "relative",
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    {/* Cabeçalho do card */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: alpha(getPriorityColor(priority), 0.1),
                            width: 40,
                            height: 40,
                          }}
                        >
                          {getPriorityIcon(priority)}
                        </Avatar>
                        <Typography
                          variant="h6"
                          fontWeight={700}
                          sx={{ color: "#334155" }}
                        >
                          {getPriorityLabel(priority)}
                        </Typography>
                      </Box>
                      <Tooltip title="Editar política">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEditDialog(priority)}
                          sx={{ color: getPriorityColor(priority) }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>

                    <Divider sx={{ my: 1.5 }} />

                    {/* Valores atuais */}
                    <Box sx={{ mt: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1.5,
                        }}
                      >
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                          Resposta:
                        </Typography>
                        <Chip
                          label={formatHours(policy.response_hours || 0)}
                          size="small"
                          sx={{
                            bgcolor: alpha(getPriorityColor(priority), 0.1),
                            color: getPriorityColor(priority),
                            fontWeight: 500,
                          }}
                        />
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1.5,
                        }}
                      >
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                          Resolução:
                        </Typography>
                        <Chip
                          label={formatHours(policy.resolution_hours || 0)}
                          size="small"
                          sx={{
                            bgcolor: alpha(getPriorityColor(priority), 0.1),
                            color: getPriorityColor(priority),
                            fontWeight: 500,
                          }}
                        />
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1.5,
                        }}
                      >
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                          Escalonamento:
                        </Typography>
                        <Chip
                          label={formatHours(policy.escalation_hours || 0)}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                          Notificar antes:
                        </Typography>
                        <Chip
                          label={`${policy.notify_before_minutes || 60} min`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            );
          })}
        </Box>

        {/* Tabela de referência dinâmica (valores da API) */}
        <Card
          elevation={0}
          sx={{
            mt: 4,
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ color: "#334155", mb: 1 }}
            >
              Tabela de Referência - SLAs Configurados
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 2 }}>
              Valores atualmente configurados no sistema por prioridade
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
                    <TableCell sx={{ fontWeight: 600 }}>Prioridade</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Tempo de Resposta
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Tempo de Resolução
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Escalonamento
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Notificar antes
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Ações
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {referenceData.map((item) => (
                    <TableRow key={item.priority} hover>
                      <TableCell>
                        <Chip
                          label={item.label}
                          size="small"
                          sx={{
                            bgcolor: alpha(item.color, 0.1),
                            color: item.color,
                            fontWeight: 500,
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" fontWeight={500}>
                          {formatHours(item.response_hours)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" fontWeight={500}>
                          {formatHours(item.resolution_hours)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {formatHours(item.escalation_hours)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {item.notify_before_minutes} min
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title={`Editar ${item.label}`}>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEditDialog(item.priority)}
                            sx={{ color: item.color }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Alert severity="success" sx={{ mt: 2, borderRadius: 2 }}>
              <Typography variant="body2">
                💡 <strong>Dica:</strong> Clique no botão{" "}
                <strong>"Editar"</strong> ao lado de cada prioridade para
                modificar os valores de SLA. As alterações são aplicadas
                imediatamente após salvar.
              </Typography>
            </Alert>
          </CardContent>
        </Card>

        {/* Informações de como funciona */}
        <Card
          elevation={0}
          sx={{
            mt: 3,
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            bgcolor: "#f8fafc",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              sx={{
                color: "#334155",
                mb: 2,
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <TimeIcon sx={{ fontSize: 20 }} />
              Como funciona o cálculo de SLA?
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              <Box sx={{ flex: "1 1 300px", minWidth: 250 }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ color: "#334155", mb: 1 }}
                >
                  📅 Baseado em horário comercial
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  Os prazos de SLA são calculados considerando apenas os
                  horários comerciais configurados para cada departamento.
                  Finais de semana e feriados podem ser excluídos.
                </Typography>
              </Box>
              <Box sx={{ flex: "1 1 300px", minWidth: 250 }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ color: "#334155", mb: 1 }}
                >
                  🚨 Notificações automáticas
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  O sistema envia alertas por email X minutos antes do
                  vencimento do SLA (configurável). Também notifica quando o SLA
                  é violado.
                </Typography>
              </Box>
              <Box sx={{ flex: "1 1 300px", minWidth: 250 }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ color: "#334155", mb: 1 }}
                >
                  ⚡ Escalonamento automático
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  Tickets que excedem o prazo de escalonamento são
                  automaticamente reatribuídos para supervisores ou gerentes.
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Dialog de Edição */}
        <Dialog
          open={openEditDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle
            sx={{
              bgcolor: "#f8fafc",
              borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155" }}>
              Editar SLA -{" "}
              {editingPriority && getPriorityLabel(editingPriority)}
            </Typography>
            <IconButton onClick={handleCloseDialog} size="small">
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                fullWidth
                label="Tempo de Resposta (horas)"
                type="number"
                value={editFormData.response_hours}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    response_hours: parseInt(e.target.value) || 0,
                  })
                }
                InputProps={{ inputProps: { min: 0 } }}
                helperText="Tempo máximo para primeira resposta"
                size="small"
              />
              <TextField
                fullWidth
                label="Tempo de Resolução (horas)"
                type="number"
                value={editFormData.resolution_hours}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    resolution_hours: parseInt(e.target.value) || 0,
                  })
                }
                InputProps={{ inputProps: { min: 0 } }}
                helperText="Tempo máximo para resolução"
                size="small"
              />
              <TextField
                fullWidth
                label="Escalonamento após (horas)"
                type="number"
                value={editFormData.escalation_hours}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    escalation_hours: parseInt(e.target.value) || 0,
                  })
                }
                InputProps={{ inputProps: { min: 0 } }}
                helperText="Tempo para escalonar automaticamente"
                size="small"
              />
              <TextField
                fullWidth
                label="Notificar antes (minutos)"
                type="number"
                value={editFormData.notify_before_minutes}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    notify_before_minutes: parseInt(e.target.value) || 0,
                  })
                }
                InputProps={{ inputProps: { min: 0, step: 15 } }}
                helperText="Minutos antes do vencimento"
                size="small"
              />
              <TextField
                fullWidth
                label="Nível máximo de escalonamento"
                type="number"
                value={editFormData.max_escalation_level}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    max_escalation_level: parseInt(e.target.value) || 1,
                  })
                }
                InputProps={{ inputProps: { min: 1, max: 5 } }}
                helperText="Níveis de escalonamento (1-5)"
                size="small"
              />
            </Box>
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
              onClick={handleSaveEdit}
              variant="contained"
              disabled={updateSLAMutation.isPending}
              sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
            >
              {updateSLAMutation.isPending ? (
                <CircularProgress size={24} />
              ) : (
                "Salvar Alterações"
              )}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Fade>
  );
};

export default SLAManagement;
