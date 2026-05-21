// pages/admin/ServiceConfiguration.js - Versão Profissional sem Grid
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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Card,
  CardContent,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  Tooltip,
  Avatar,
  useTheme,
  alpha,
  Fade,
  Zoom,
  Divider,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Category as CategoryIcon,
  Build as BuildIcon,
  Assignment as AssignmentIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as ActiveIcon,
  Block as InactiveIcon,
  Refresh as RefreshIcon,
  Business as BusinessIcon,
  Label as LabelIcon,
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  Schedule as ScheduleIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

// ==================== MAIN COMPONENT ====================
const ServiceConfiguration = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const queryClient = useQueryClient();

  const { data: departments } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const response = await api.get("/departments");
      return response.data;
    },
  });

  const { data: serviceTypes } = useQuery({
    queryKey: ["service-types"],
    queryFn: async () => {
      const response = await api.get("/services/types");
      return response.data;
    },
  });

  if (!departments || !serviceTypes) return <LoadingSpinner />;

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
            }}
          >
            <Avatar
              sx={{
                bgcolor: alpha("#dc2626", 0.1),
                color: "#dc2626",
                width: 48,
                height: 48,
              }}
            >
              <BuildIcon />
            </Avatar>
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{ color: "#334155" }}
              >
                Configuração de Serviços
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b" }}>
                Gerencie tipos de serviço, associe a departamentos e configure
                subcategorias
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Tabs */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            overflow: "hidden",
          }}
        >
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
              icon={<BuildIcon />}
              iconPosition="start"
              label="Tipos de Serviço"
            />
            <Tab
              icon={<AssignmentIcon />}
              iconPosition="start"
              label="Associação a Departamentos"
            />
            <Tab
              icon={<CategoryIcon />}
              iconPosition="start"
              label="Subcategorias"
            />
          </Tabs>

          <Box sx={{ p: 2.5 }}>
            {activeTab === 0 && (
              <ServiceTypesManager serviceTypes={serviceTypes} />
            )}
            {activeTab === 1 && (
              <DepartmentServiceMapping
                departments={departments}
                serviceTypes={serviceTypes}
                selectedDepartment={selectedDepartment}
                onSelectDepartment={setSelectedDepartment}
              />
            )}
            {activeTab === 2 && (
              <SubcategoriesManager departments={departments} />
            )}
          </Box>
        </Paper>
      </Box>
    </Fade>
  );
};

// ==================== SERVICE TYPES MANAGER ====================
const ServiceTypesManager = ({ serviceTypes }) => {
  const theme = useTheme();
  const [openDialog, setOpenDialog] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "build",
    color: "#dc2626",
    display_order: 0,
  });
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/admin/services/types", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["service-types"]);
      toast.success("Tipo de serviço criado");
      handleClose();
    },
    onError: () => toast.error("Erro ao criar tipo de serviço"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/admin/services/types/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["service-types"]);
      toast.success("Tipo de serviço atualizado");
      handleClose();
    },
    onError: () => toast.error("Erro ao atualizar tipo de serviço"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/admin/services/types/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["service-types"]);
      toast.success("Tipo de serviço removido");
    },
    onError: () => toast.error("Erro ao remover tipo de serviço"),
  });

  const handleOpen = (service = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name,
        description: service.description || "",
        icon: service.icon || "build",
        color: service.color || "#dc2626",
        display_order: service.display_order || 0,
      });
    } else {
      setEditingService(null);
      setFormData({
        name: "",
        description: "",
        icon: "build",
        color: "#dc2626",
        display_order: 0,
      });
    }
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setEditingService(null);
  };

  const handleSubmit = () => {
    if (editingService) {
      updateMutation.mutate({ id: editingService.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const iconOptions = [
    "build",
    "support_agent",
    "warning",
    "add_circle",
    "sync",
    "help",
    "settings",
    "bug_report",
    "feedback",
    "shopping_cart",
  ];

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
          sx={{
            bgcolor: "#dc2626",
            "&:hover": { bgcolor: "#b91c1c" },
            borderRadius: 2,
          }}
        >
          Novo Tipo de Serviço
        </Button>
      </Box>

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{ border: `1px solid ${alpha("#e2e8f0", 0.8)}`, borderRadius: 2 }}
      >
        <Table>
          <TableHead sx={{ bgcolor: "#f8fafc" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Serviço</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Descrição</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Ícone</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Ordem</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                Ações
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {serviceTypes.map((service) => (
              <TableRow key={service.id} hover>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 1,
                        bgcolor: `${service.color}20`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <BuildIcon sx={{ color: service.color, fontSize: 20 }} />
                    </Box>
                    <Typography fontWeight={500} sx={{ color: "#334155" }}>
                      {service.name}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell sx={{ color: "#64748b" }}>
                  {service.description}
                </TableCell>
                <TableCell>
                  <Chip label={service.icon} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Chip
                    label={service.is_active ? "Ativo" : "Inativo"}
                    size="small"
                    sx={{
                      bgcolor: service.is_active
                        ? alpha("#10b981", 0.1)
                        : alpha("#dc2626", 0.1),
                      color: service.is_active ? "#10b981" : "#dc2626",
                    }}
                  />
                </TableCell>
                <TableCell>{service.display_order}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Editar">
                    <IconButton
                      size="small"
                      onClick={() => handleOpen(service)}
                      sx={{ color: "#64748b" }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Excluir">
                    <IconButton
                      size="small"
                      onClick={() => {
                        if (window.confirm(`Remover ${service.name}?`))
                          deleteMutation.mutate(service.id);
                      }}
                    >
                      <DeleteIcon fontSize="small" sx={{ color: "#dc2626" }} />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog */}
      <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{
            bgcolor: "#f8fafc",
            borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ color: "#334155" }}>
            {editingService ? "Editar Tipo de Serviço" : "Novo Tipo de Serviço"}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Nome do Serviço"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            margin="normal"
            required
            placeholder="Ex: Request Support"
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
            rows={2}
            placeholder="Descreva o tipo de serviço..."
          />
          <TextField
            fullWidth
            select
            label="Ícone"
            value={formData.icon}
            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
            margin="normal"
          >
            {iconOptions.map((icon) => (
              <MenuItem key={icon} value={icon}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <BuildIcon fontSize="small" />
                  <Typography>{icon}</Typography>
                </Box>
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            type="color"
            label="Cor"
            value={formData.color}
            onChange={(e) =>
              setFormData({ ...formData, color: e.target.value })
            }
            margin="normal"
          />
          <TextField
            fullWidth
            type="number"
            label="Ordem de Exibição"
            value={formData.display_order}
            onChange={(e) =>
              setFormData({
                ...formData,
                display_order: parseInt(e.target.value),
              })
            }
            margin="normal"
          />
        </DialogContent>
        <DialogActions
          sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
        >
          <Button
            onClick={handleClose}
            variant="outlined"
            sx={{ borderColor: "#cbd5e1", color: "#64748b" }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
          >
            {editingService ? "Atualizar" : "Criar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ==================== DEPARTMENT SERVICE MAPPING ====================
const DepartmentServiceMapping = ({
  departments,
  serviceTypes,
  selectedDepartment,
  onSelectDepartment,
}) => {
  const theme = useTheme();
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState("");
  const [formData, setFormData] = useState({
    display_order: 0,
    requires_approval: false,
    estimated_resolution_hours: 24,
  });
  const queryClient = useQueryClient();

  const { data: deptServices, refetch } = useQuery({
    queryKey: ["dept-services", selectedDepartment?.id],
    queryFn: async () => {
      if (!selectedDepartment) return [];
      const response = await api.get(
        `/departments/${selectedDepartment.id}/services`,
      );
      return response.data;
    },
    enabled: !!selectedDepartment,
  });

  const assignMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(
        `/admin/departments/${selectedDepartment.id}/services`,
        {
          service_type_id: selectedServiceType,
          ...formData,
        },
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-services", selectedDepartment?.id]);
      toast.success("Serviço associado ao departamento");
      handleClose();
      refetch();
    },
    onError: () => toast.error("Erro ao associar serviço"),
  });

  const removeMutation = useMutation({
    mutationFn: async (serviceTypeId) => {
      await api.delete(
        `/admin/departments/${selectedDepartment.id}/services/${serviceTypeId}`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-services", selectedDepartment?.id]);
      toast.success("Serviço removido do departamento");
      refetch();
    },
    onError: () => toast.error("Erro ao remover serviço"),
  });

  const handleOpen = () => {
    setSelectedServiceType("");
    setFormData({
      display_order: 0,
      requires_approval: false,
      estimated_resolution_hours: 24,
    });
    setOpenDialog(true);
  };

  const handleClose = () => setOpenDialog(false);
  const handleAssign = () => {
    if (selectedServiceType) assignMutation.mutate();
  };

  const availableServices = serviceTypes.filter(
    (st) =>
      !deptServices?.some((ds) => ds.service_type_id === st.id) && st.is_active,
  );

  return (
    <Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Lista de Departamentos */}
        <Box sx={{ flex: "1 1 280px", minWidth: 250 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
              border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ color: "#334155", mb: 2 }}
            >
              Departamentos
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ maxHeight: 500, overflowY: "auto" }}>
              {departments.map((dept) => (
                <Card
                  key={dept.id}
                  elevation={0}
                  sx={{
                    mb: 1,
                    cursor: "pointer",
                    border: `1px solid ${selectedDepartment?.id === dept.id ? "#dc2626" : alpha("#e2e8f0", 0.8)}`,
                    bgcolor:
                      selectedDepartment?.id === dept.id
                        ? alpha("#dc2626", 0.05)
                        : "#ffffff",
                    transition: "all 0.2s",
                    "&:hover": {
                      borderColor: "#dc2626",
                      bgcolor: alpha("#dc2626", 0.02),
                    },
                  }}
                  onClick={() => onSelectDepartment(dept)}
                >
                  <CardContent sx={{ py: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: alpha("#dc2626", 0.1),
                          color: "#dc2626",
                        }}
                      >
                        {dept.name?.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography fontWeight={600} sx={{ color: "#334155" }}>
                          {dept.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                          {dept.description || "Sem descrição"}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Paper>
        </Box>

        {/* Serviços do Departamento */}
        <Box sx={{ flex: "2 1 500px", minWidth: 400 }}>
          {selectedDepartment ? (
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 2,
                  mb: 2,
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "#334155" }}
                >
                  Serviços - {selectedDepartment.name}
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleOpen}
                  disabled={availableServices.length === 0}
                  sx={{
                    bgcolor: "#dc2626",
                    "&:hover": { bgcolor: "#b91c1c" },
                    borderRadius: 2,
                  }}
                >
                  Adicionar Serviço
                </Button>
              </Box>

              {deptServices?.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  Nenhum serviço associado a este departamento.
                </Alert>
              ) : (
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
                        <TableCell sx={{ fontWeight: 600 }}>Serviço</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          Configurações
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Ordem</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          Ações
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {deptServices?.map((service) => (
                        <TableRow key={service.id} hover>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <BuildIcon sx={{ color: service.color }} />
                              <Typography
                                fontWeight={500}
                                sx={{ color: "#334155" }}
                              >
                                {service.name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                gap: 0.5,
                                flexWrap: "wrap",
                              }}
                            >
                              <Chip
                                label={
                                  service.requires_approval
                                    ? "Requer Aprovação"
                                    : "Auto-atribuição"
                                }
                                size="small"
                                variant="outlined"
                              />
                              <Chip
                                label={`${service.estimated_resolution_hours}h`}
                                size="small"
                                variant="outlined"
                              />
                            </Box>
                          </TableCell>
                          <TableCell>{service.display_order}</TableCell>
                          <TableCell align="right">
                            <Tooltip title="Remover">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  if (
                                    window.confirm(`Remover ${service.name}?`)
                                  )
                                    removeMutation.mutate(
                                      service.service_type_id,
                                    );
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
              )}
            </Paper>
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
              <AssignmentIcon sx={{ fontSize: 48, color: "#cbd5e1", mb: 1 }} />
              <Typography sx={{ color: "#64748b" }}>
                Selecione um departamento para gerenciar seus serviços
              </Typography>
            </Paper>
          )}
        </Box>
      </Box>

      {/* Dialog */}
      <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{
            bgcolor: "#f8fafc",
            borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Adicionar Serviço ao Departamento
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <TextField
            fullWidth
            select
            label="Tipo de Serviço"
            value={selectedServiceType}
            onChange={(e) => setSelectedServiceType(e.target.value)}
            margin="normal"
          >
            {availableServices.map((service) => (
              <MenuItem key={service.id} value={service.id}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <BuildIcon sx={{ color: service.color }} />
                  {service.name}
                </Box>
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            type="number"
            label="Ordem de Exibição"
            value={formData.display_order}
            onChange={(e) =>
              setFormData({
                ...formData,
                display_order: parseInt(e.target.value),
              })
            }
            margin="normal"
          />
          <FormControlLabel
            control={
              <Switch
                checked={formData.requires_approval}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    requires_approval: e.target.checked,
                  })
                }
              />
            }
            label="Requer Aprovação"
          />
          <TextField
            fullWidth
            type="number"
            label="Horas Estimadas para Resolução"
            value={formData.estimated_resolution_hours}
            onChange={(e) =>
              setFormData({
                ...formData,
                estimated_resolution_hours: parseInt(e.target.value),
              })
            }
            margin="normal"
          />
        </DialogContent>
        <DialogActions
          sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
        >
          <Button onClick={handleClose} variant="outlined">
            Cancelar
          </Button>
          <Button
            onClick={handleAssign}
            variant="contained"
            disabled={!selectedServiceType}
            sx={{ bgcolor: "#dc2626" }}
          >
            Adicionar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ==================== SUBCATEGORIES MANAGER ====================
const SubcategoriesManager = ({ departments }) => {
  const theme = useTheme();
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    display_order: 0,
    requires_attachment: false,
    requires_priority_override: false,
    default_priority: "medium",
  });
  const queryClient = useQueryClient();

  const { data: deptServices } = useQuery({
    queryKey: ["dept-services", selectedDepartment?.id],
    queryFn: async () => {
      if (!selectedDepartment) return [];
      const response = await api.get(
        `/departments/${selectedDepartment.id}/services`,
      );
      return response.data;
    },
    enabled: !!selectedDepartment,
  });

  const { data: subcategories, refetch } = useQuery({
    queryKey: ["subcategories", selectedService?.id],
    queryFn: async () => {
      if (!selectedService) return [];
      const response = await api.get(
        `/departments/${selectedDepartment.id}/services`,
      );
      const service = response.data.find((s) => s.id === selectedService.id);
      return service?.subcategories || [];
    },
    enabled: !!selectedService,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post(
        `/admin/department-services/${selectedService.id}/subcategories`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-services", selectedDepartment?.id]);
      toast.success("Subcategoria criada");
      handleClose();
      refetch();
    },
    onError: () => toast.error("Erro ao criar subcategoria"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/admin/subcategories/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-services", selectedDepartment?.id]);
      toast.success("Subcategoria atualizada");
      handleClose();
      refetch();
    },
    onError: () => toast.error("Erro ao atualizar subcategoria"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/admin/subcategories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["dept-services", selectedDepartment?.id]);
      toast.success("Subcategoria removida");
      refetch();
    },
    onError: () => toast.error("Erro ao remover subcategoria"),
  });

  const handleOpen = (subcategory = null) => {
    if (subcategory) {
      setEditingSubcategory(subcategory);
      setFormData({
        name: subcategory.name,
        description: subcategory.description || "",
        display_order: subcategory.display_order || 0,
        requires_attachment: subcategory.requires_attachment || false,
        requires_priority_override:
          subcategory.requires_priority_override || false,
        default_priority: subcategory.default_priority || "medium",
      });
    } else {
      setEditingSubcategory(null);
      setFormData({
        name: "",
        description: "",
        display_order: 0,
        requires_attachment: false,
        requires_priority_override: false,
        default_priority: "medium",
      });
    }
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setEditingSubcategory(null);
  };

  const handleSubmit = () => {
    if (editingSubcategory) {
      updateMutation.mutate({ id: editingSubcategory.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Departamentos */}
        <Box sx={{ flex: "1 1 250px", minWidth: 220 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
              border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ color: "#334155", mb: 2 }}
            >
              Departamentos
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ maxHeight: 500, overflowY: "auto" }}>
              {departments.map((dept) => (
                <Card
                  key={dept.id}
                  elevation={0}
                  sx={{
                    mb: 1,
                    cursor: "pointer",
                    border: `1px solid ${selectedDepartment?.id === dept.id ? "#dc2626" : alpha("#e2e8f0", 0.8)}`,
                    bgcolor:
                      selectedDepartment?.id === dept.id
                        ? alpha("#dc2626", 0.05)
                        : "#ffffff",
                    transition: "all 0.2s",
                    "&:hover": { borderColor: "#dc2626" },
                  }}
                  onClick={() => {
                    setSelectedDepartment(dept);
                    setSelectedService(null);
                  }}
                >
                  <CardContent sx={{ py: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: alpha("#dc2626", 0.1),
                          color: "#dc2626",
                        }}
                      >
                        {dept.name?.charAt(0).toUpperCase()}
                      </Avatar>
                      <Typography fontWeight={500} sx={{ color: "#334155" }}>
                        {dept.name}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Paper>
        </Box>

        {/* Serviços */}
        <Box sx={{ flex: "1 1 300px", minWidth: 260 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
              border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ color: "#334155", mb: 2 }}
            >
              Serviços
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ maxHeight: 500, overflowY: "auto" }}>
              {deptServices?.map((service) => (
                <Card
                  key={service.id}
                  elevation={0}
                  sx={{
                    mb: 1,
                    cursor: "pointer",
                    border: `1px solid ${selectedService?.id === service.id ? "#dc2626" : alpha("#e2e8f0", 0.8)}`,
                    bgcolor:
                      selectedService?.id === service.id
                        ? alpha("#dc2626", 0.05)
                        : "#ffffff",
                    transition: "all 0.2s",
                    "&:hover": { borderColor: "#dc2626" },
                  }}
                  onClick={() => setSelectedService(service)}
                >
                  <CardContent sx={{ py: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <BuildIcon sx={{ color: service.color }} />
                      <Box>
                        <Typography fontWeight={500} sx={{ color: "#334155" }}>
                          {service.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                          {service.subcategories_count || 0} subcategorias
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
              {deptServices?.length === 0 && selectedDepartment && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Nenhum serviço associado.
                </Alert>
              )}
            </Box>
          </Paper>
        </Box>

        {/* Subcategorias */}
        <Box sx={{ flex: "2 1 400px", minWidth: 350 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
                mb: 2,
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{ color: "#334155" }}
              >
                Subcategorias - {selectedService?.name || ""}
              </Typography>
              {selectedService && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpen()}
                  sx={{ bgcolor: "#dc2626", borderRadius: 2 }}
                >
                  Nova Subcategoria
                </Button>
              )}
            </Box>
            <Divider />

            <Box sx={{ mt: 2 }}>
              {!selectedService ? (
                <Alert severity="info">
                  Selecione um serviço para gerenciar subcategorias
                </Alert>
              ) : subcategories?.length === 0 ? (
                <Alert severity="info">
                  Nenhuma subcategoria para este serviço.
                </Alert>
              ) : (
                subcategories?.map((sub) => (
                  <Accordion
                    key={sub.id}
                    elevation={0}
                    sx={{
                      border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                      mb: 1,
                      "&:before": { display: "none" },
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          flex: 1,
                          flexWrap: "wrap",
                        }}
                      >
                        <Typography fontWeight={600} sx={{ color: "#334155" }}>
                          {sub.name}
                        </Typography>
                        {sub.requires_attachment && (
                          <Chip label="Anexo" size="small" variant="outlined" />
                        )}
                        {sub.default_priority !== "medium" && (
                          <Chip
                            label={
                              sub.default_priority === "urgent"
                                ? "Urgente"
                                : sub.default_priority === "high"
                                  ? "Alta"
                                  : sub.default_priority === "low"
                                    ? "Baixa"
                                    : "Média"
                            }
                            size="small"
                            sx={{
                              bgcolor:
                                sub.default_priority === "urgent"
                                  ? alpha("#dc2626", 0.1)
                                  : alpha("#10b981", 0.1),
                              color:
                                sub.default_priority === "urgent"
                                  ? "#dc2626"
                                  : "#10b981",
                            }}
                          />
                        )}
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography
                        variant="body2"
                        sx={{ color: "#64748b", mb: 2 }}
                      >
                        {sub.description || "Sem descrição"}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          justifyContent: "flex-end",
                        }}
                      >
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleOpen(sub)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() => {
                            if (window.confirm(`Remover ${sub.name}?`))
                              deleteMutation.mutate(sub.id);
                          }}
                        >
                          Excluir
                        </Button>
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                ))
              )}
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* Dialog */}
      <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{
            bgcolor: "#f8fafc",
            borderBottom: `1px solid ${alpha("#e2e8f0", 0.8)}`,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            {editingSubcategory ? "Editar Subcategoria" : "Nova Subcategoria"}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Nome da Subcategoria"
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
            rows={2}
          />
          <TextField
            fullWidth
            type="number"
            label="Ordem de Exibição"
            value={formData.display_order}
            onChange={(e) =>
              setFormData({
                ...formData,
                display_order: parseInt(e.target.value),
              })
            }
            margin="normal"
          />
          <FormControlLabel
            control={
              <Switch
                checked={formData.requires_attachment}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    requires_attachment: e.target.checked,
                  })
                }
              />
            }
            label="Requer Anexo"
          />
          <FormControlLabel
            control={
              <Switch
                checked={formData.requires_priority_override}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    requires_priority_override: e.target.checked,
                  })
                }
              />
            }
            label="Permite Sobrescrever Prioridade"
          />
          <TextField
            fullWidth
            select
            label="Prioridade Padrão"
            value={formData.default_priority}
            onChange={(e) =>
              setFormData({ ...formData, default_priority: e.target.value })
            }
            margin="normal"
          >
            <MenuItem value="low">🔵 Baixa</MenuItem>
            <MenuItem value="medium">🟡 Média</MenuItem>
            <MenuItem value="high">🟠 Alta</MenuItem>
            <MenuItem value="urgent">🔴 Urgente</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions
          sx={{ p: 2.5, borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}` }}
        >
          <Button onClick={handleClose} variant="outlined">
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{ bgcolor: "#dc2626" }}
          >
            {editingSubcategory ? "Atualizar" : "Criar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ServiceConfiguration;
