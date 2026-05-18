// SLAManagement.js - Apenas configurações (sem dashboard)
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
  Grid2 as Grid,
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
  Email as EmailIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../services/api";

const SLAManagement = () => {
  const [slaPolicies, setSlaPolicies] = useState({});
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
      // Recarregar dados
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

  const handleChange = (priority, field, value) => {
    setSlaPolicies((prev) => ({
      ...prev,
      [priority]: {
        ...prev[priority],
        [field]: parseInt(value) || 0,
      },
    }));
  };

  const handleGlobalChange = (field, value) => {
    setGlobalSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (priority) => {
    const policy = slaPolicies[priority];
    if (policy) {
      updateSLAMutation.mutate({
        priority,
        data: {
          response_hours: policy.response_hours,
          resolution_hours: policy.resolution_hours,
          escalation_hours: policy.escalation_hours || 0,
          notify_before_minutes: policy.notify_before_minutes || 60,
          max_escalation_level: policy.max_escalation_level || 3,
        },
      });
    }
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

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );
  }

  const priorities = ["urgent", "high", "medium", "low"];

  return (
    <Box sx={{ p: 3 }}>
      {/* Cabeçalho */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Configurações de SLA
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Gerencie as políticas de nível de serviço para cada prioridade
          </Typography>
        </Box>
        <Tooltip title="Restaurar configurações padrão">
          <Button
            variant="outlined"
            startIcon={<RestoreIcon />}
            onClick={handleResetDefaults}
            sx={{ borderColor: "#dc2626", color: "#dc2626" }}
          >
            Restaurar Padrão
          </Button>
        </Tooltip>
      </Box>

      {/* Alertas */}
      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        <Box display="flex" alignItems="center" gap={1}>
          <WarningIcon />
          <Typography variant="body2">
            As políticas SLA definem o tempo máximo para primeira resposta e
            resolução dos tickets. O sistema enviará alertas automáticos quando
            os prazos estiverem próximos do vencimento.
          </Typography>
        </Box>
      </Alert>

      {/* Configurações Globais */}
      <Accordion defaultExpanded sx={{ mb: 3, borderRadius: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            Configurações Globais de SLA
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
            <Box sx={{ flex: "1 1 250px" }}>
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
                    <Typography variant="body2" fontWeight={500}>
                      Auto-escalonamento
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Escalonar automaticamente tickets vencidos
                    </Typography>
                  </Box>
                }
              />
            </Box>
            <Box sx={{ flex: "1 1 250px" }}>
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
                    <Typography variant="body2" fontWeight={500}>
                      Notificar violações
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Enviar emails quando SLA for violado
                    </Typography>
                  </Box>
                }
              />
            </Box>
            <Box sx={{ flex: "1 1 250px" }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={globalSettings.working_days_only}
                    onChange={(e) =>
                      handleGlobalChange("working_days_only", e.target.checked)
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
                    <Typography variant="body2" fontWeight={500}>
                      Apenas dias úteis
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Calcular SLA apenas em dias úteis
                    </Typography>
                  </Box>
                }
              />
            </Box>
            <Box sx={{ flex: "1 1 250px" }}>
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
                    <NotifyIcon sx={{ mr: 1, color: "#64748b" }} />
                  ),
                }}
                helperText="Minutos antes do vencimento"
              />
            </Box>
          </Box>
          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSaveGlobal}
              disabled={updateGlobalSettingsMutation.isPending}
              sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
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

      {/* Cards de configuração por prioridade */}
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        Políticas por Prioridade
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {priorities.map((priority) => {
          const policy = slaPolicies[priority] || {};
          return (
            <Card
              key={priority}
              sx={{
                flex: "1 1 400px",
                borderRadius: 3,
                borderTop: `4px solid ${getPriorityColor(priority)}`,
              }}
            >
              <CardContent>
                {/* Cabeçalho do card */}
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={3}
                >
                  <Box display="flex" alignItems="center" gap={1}>
                    {getPriorityIcon(priority)}
                    <Typography variant="h6" fontWeight={600}>
                      {getPriorityLabel(priority)}
                    </Typography>
                  </Box>
                  <Chip
                    icon={<TimeIcon />}
                    label={`${policy.response_hours || 0}h resposta`}
                    size="small"
                    sx={{
                      bgcolor: `${getPriorityColor(priority)}20`,
                      color: getPriorityColor(priority),
                    }}
                  />
                </Box>

                {/* Campos de configuração */}
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                  <Box sx={{ flex: "1 1 200px" }}>
                    <TextField
                      fullWidth
                      label="Tempo de Resposta (horas)"
                      type="number"
                      value={policy.response_hours || 0}
                      onChange={(e) =>
                        handleChange(priority, "response_hours", e.target.value)
                      }
                      InputProps={{ inputProps: { min: 0 } }}
                      helperText="Tempo máximo para primeira resposta"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 200px" }}>
                    <TextField
                      fullWidth
                      label="Tempo de Resolução (horas)"
                      type="number"
                      value={policy.resolution_hours || 0}
                      onChange={(e) =>
                        handleChange(
                          priority,
                          "resolution_hours",
                          e.target.value,
                        )
                      }
                      InputProps={{ inputProps: { min: 0 } }}
                      helperText="Tempo máximo para resolução"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 200px" }}>
                    <TextField
                      fullWidth
                      label="Escalonamento após (horas)"
                      type="number"
                      value={policy.escalation_hours || 0}
                      onChange={(e) =>
                        handleChange(
                          priority,
                          "escalation_hours",
                          e.target.value,
                        )
                      }
                      InputProps={{ inputProps: { min: 0 } }}
                      helperText="Tempo para escalonar automaticamente"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 200px" }}>
                    <TextField
                      fullWidth
                      label="Notificar antes (minutos)"
                      type="number"
                      value={policy.notify_before_minutes || 60}
                      onChange={(e) =>
                        handleChange(
                          priority,
                          "notify_before_minutes",
                          e.target.value,
                        )
                      }
                      InputProps={{ inputProps: { min: 0, step: 15 } }}
                      helperText="Minutos antes do vencimento"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 200px" }}>
                    <TextField
                      fullWidth
                      label="Nível máximo de escalonamento"
                      type="number"
                      value={policy.max_escalation_level || 3}
                      onChange={(e) =>
                        handleChange(
                          priority,
                          "max_escalation_level",
                          e.target.value,
                        )
                      }
                      InputProps={{ inputProps: { min: 1, max: 5 } }}
                      helperText="Níveis de escalonamento (1-5)"
                    />
                  </Box>
                </Box>

                {/* Botão salvar */}
                <Box display="flex" justifyContent="flex-end" mt={3}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={() => handleSave(priority)}
                    disabled={updateSLAMutation.isPending}
                    sx={{
                      bgcolor: getPriorityColor(priority),
                      "&:hover": {
                        bgcolor: getPriorityColor(priority),
                        filter: "brightness(0.9)",
                      },
                    }}
                  >
                    {updateSLAMutation.isPending ? (
                      <CircularProgress size={24} />
                    ) : (
                      `Salvar ${getPriorityLabel(priority)}`
                    )}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {/* Tabela de referência rápida */}
      <Card sx={{ mt: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Tabela de Referência - SLAs Padrão
          </Typography>
          <Typography variant="body2" color="textSecondary" mb={2}>
            Valores recomendados baseados em práticas de mercado ITIL
          </Typography>

          <TableContainer component={Paper} elevation={0}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                  <TableCell>Prioridade</TableCell>
                  <TableCell align="center">Tempo de Resposta</TableCell>
                  <TableCell align="center">Tempo de Resolução</TableCell>
                  <TableCell align="center">Escalonamento</TableCell>
                  <TableCell align="center">Notificar antes</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Chip
                      label="Urgente"
                      size="small"
                      sx={{ bgcolor: "#fee2e2", color: "#dc2626" }}
                    />
                  </TableCell>
                  <TableCell align="center">1 hora</TableCell>
                  <TableCell align="center">4 horas</TableCell>
                  <TableCell align="center">2 horas</TableCell>
                  <TableCell align="center">30 min</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Chip
                      label="Alta"
                      size="small"
                      sx={{ bgcolor: "#fff7ed", color: "#f97316" }}
                    />
                  </TableCell>
                  <TableCell align="center">4 horas</TableCell>
                  <TableCell align="center">8 horas</TableCell>
                  <TableCell align="center">6 horas</TableCell>
                  <TableCell align="center">60 min</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Chip
                      label="Média"
                      size="small"
                      sx={{ bgcolor: "#fefce8", color: "#eab308" }}
                    />
                  </TableCell>
                  <TableCell align="center">8 horas</TableCell>
                  <TableCell align="center">24 horas</TableCell>
                  <TableCell align="center">16 horas</TableCell>
                  <TableCell align="center">120 min</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Chip
                      label="Baixa"
                      size="small"
                      sx={{ bgcolor: "#ecfdf5", color: "#10b981" }}
                    />
                  </TableCell>
                  <TableCell align="center">24 horas</TableCell>
                  <TableCell align="center">48 horas</TableCell>
                  <TableCell align="center">40 horas</TableCell>
                  <TableCell align="center">240 min</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="body2">
              💡 <strong>Dica:</strong> Para restaurar qualquer política para o
              valor padrão, clique no botão "Restaurar Padrão" no topo da
              página. As alterações são aplicadas imediatamente após salvar.
            </Typography>
          </Alert>
        </CardContent>
      </Card>

      {/* Informações de como funciona */}
      <Card sx={{ mt: 3, borderRadius: 3, bgcolor: "#f8fafc" }}>
        <CardContent>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            <TimeIcon sx={{ mr: 1, verticalAlign: "middle", fontSize: 20 }} />
            Como funciona o cálculo de SLA?
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
            <Box sx={{ flex: "1 1 300px" }}>
              <Typography variant="body2" fontWeight={500} gutterBottom>
                📅 Baseado em horário comercial
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Os prazos de SLA são calculados considerando apenas os horários
                comerciais configurados para cada departamento. Finais de semana
                e feriados podem ser excluídos.
              </Typography>
            </Box>
            <Box sx={{ flex: "1 1 300px" }}>
              <Typography variant="body2" fontWeight={500} gutterBottom>
                🚨 Notificações automáticas
              </Typography>
              <Typography variant="body2" color="textSecondary">
                O sistema envia alertas por email X minutos antes do vencimento
                do SLA (configurável). Também notifica quando o SLA é violado.
              </Typography>
            </Box>
            <Box sx={{ flex: "1 1 300px" }}>
              <Typography variant="body2" fontWeight={500} gutterBottom>
                ⚡ Escalonamento automático
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Tickets que excedem o prazo de escalonamento são automaticamente
                reatribuídos para supervisores ou gerentes.
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SLAManagement;
