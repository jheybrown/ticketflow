// pages/user/UserTicketCreate.js - Versão Full Width com Fundo Branco e Cards Cinza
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
  Chip,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Fade,
  Zoom,
  Slide,
  useTheme,
  alpha,
  Avatar,
  StepConnector,
  stepConnectorClasses,
  styled,
} from "@mui/material";
import {
  CheckCircle as CheckIcon,
  Build as ServiceIcon,
  Category as SubcategoryIcon,
  ArrowForward as ArrowForwardIcon,
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Business as BusinessIcon,
  Description as DescriptionIcon,
  Label as LabelIcon,
  Verified as VerifiedIcon,
  AutoAwesome as AutoAwesomeIcon,
} from "@mui/icons-material";
import { useQuery, useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ticketService from "../../services/ticketService";
import departmentService from "../../services/departmentService";
import serviceService from "../../services/serviceService";
import LoadingSpinner from "../../components/LoadingSpinner";

// Step Connector Customizado
const CustomStepConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      borderColor: "#dc2626",
    },
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      borderColor: "#10b981",
    },
  },
  [`& .${stepConnectorClasses.line}`]: {
    borderColor: theme.palette.mode === "dark" ? "#334155" : "#e2e8f0",
    borderTopWidth: 2,
    borderRadius: 1,
  },
}));

// Step Icon Customizado
const CustomStepIcon = ({ active, completed, icon }) => {
  return (
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: active ? "#dc2626" : completed ? "#10b981" : "#cbd5e1",
        color: "white",
        fontWeight: 600,
        fontSize: 14,
        transition: "all 0.3s ease",
        transform: active ? "scale(1.1)" : "scale(1)",
        boxShadow: active ? "0 0 0 4px rgba(220, 38, 38, 0.2)" : "none",
      }}
    >
      {completed ? <CheckIcon sx={{ fontSize: 18 }} /> : icon}
    </Box>
  );
};

const UserTicketCreate = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    department_id: "",
    service_type_id: "",
    service_subcategory_id: "",
  });
  const [availableServices, setAvailableServices] = useState([]);
  const [availableSubcategories, setAvailableSubcategories] = useState([]);
  const [selectedServiceConfig, setSelectedServiceConfig] = useState(null);
  const [departmentError, setDepartmentError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Buscar departamentos
  const { data: departments, isLoading: deptsLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: departmentService.getDepartments,
  });

  // Buscar serviços quando departamento mudar
  const fetchDepartmentServices = async (departmentId) => {
    if (!departmentId) {
      setAvailableServices([]);
      return;
    }
    try {
      const services = await serviceService.getDepartmentServices(departmentId);
      setAvailableServices(services);

      setFormData((prev) => ({
        ...prev,
        service_type_id: "",
        service_subcategory_id: "",
      }));
      setAvailableSubcategories([]);
      setSelectedServiceConfig(null);

      if (services.length === 0) {
        setDepartmentError(true);
      } else {
        setDepartmentError(false);
      }
    } catch (error) {
      console.error("Erro ao buscar serviços:", error);
      setAvailableServices([]);
      setDepartmentError(true);
    }
  };

  // Buscar subcategorias quando serviço mudar
  const handleServiceChange = (serviceId) => {
    const service = availableServices.find((s) => s.id === serviceId);
    setFormData({
      ...formData,
      service_type_id: serviceId,
      service_subcategory_id: "",
    });
    setAvailableSubcategories(service?.subcategories || []);
    setSelectedServiceConfig(service);

    if (service?.default_priority) {
      setFormData((prev) => ({ ...prev, priority: service.default_priority }));
    }
  };

  const handleDepartmentChange = (deptId) => {
    setFormData({ ...formData, department_id: deptId });
    fetchDepartmentServices(deptId);
    setActiveStep(1);
  };

  const canProceedToStep2 =
    formData.department_id && !departmentError && availableServices.length > 0;
  const canProceedToStep3 = formData.service_type_id;
  const canSubmit =
    formData.title && formData.description && formData.service_type_id;

  const createTicketMutation = useMutation({
    mutationFn: ticketService.createTicket,
    onSuccess: (response) => {
      setIsSubmitting(false);
      toast.success(
        (t) => (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              ✅ Ticket criado com sucesso!
            </Typography>
            <Typography variant="caption">
              Número: {response.ticketNumber}
            </Typography>
          </Box>
        ),
        { duration: 4000 },
      );
      setTimeout(() => navigate(`/tickets/${response.ticketId}`), 1500);
    },
    onError: (error) => {
      setIsSubmitting(false);
      toast.error(error.response?.data?.error || "Erro ao criar ticket");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);
    const ticketData = {
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      department_id: formData.department_id,
      service_type_id: formData.service_type_id,
      service_subcategory_id: formData.service_subcategory_id || null,
    };

    createTicketMutation.mutate(ticketData);
  };

  const handleNext = () => {
    if (activeStep === 0 && canProceedToStep2) {
      setActiveStep(1);
    } else if (activeStep === 1 && canProceedToStep3) {
      setActiveStep(2);
    } else if (activeStep === 0 && !canProceedToStep2) {
      toast.error("Selecione um departamento válido com serviços disponíveis");
    } else if (activeStep === 1 && !canProceedToStep3) {
      toast.error("Selecione um tipo de serviço");
    }
  };

  const handleBack = () => setActiveStep((prev) => prev - 1);

  const steps = [
    { label: "Departamento", icon: 1, description: "Escolha o setor" },
    { label: "Serviço", icon: 2, description: "Selecione o tipo" },
    { label: "Detalhes", icon: 3, description: "Descreva sua solicitação" },
  ];

  if (deptsLoading) return <LoadingSpinner />;

  return (
    <Fade in timeout={500}>
      <Box sx={{ width: "100%", p: { xs: 2, md: 3 } }}>
        {/* Header com Fundo Branco e Texto Cinza */}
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
                width: 56,
                height: 56,
                bgcolor: alpha("#dc2626", 0.1),
                color: "#dc2626",
              }}
            >
              <AutoAwesomeIcon />
            </Avatar>
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                gutterBottom
                sx={{ color: "#334155" }}
              >
                Abrir Novo Ticket
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b" }}>
                Preencha as informações abaixo para abrir um novo ticket de
                suporte. Nossa equipe responderá em breve.
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Stepper Modernizado */}
        <Stepper
          activeStep={activeStep}
          connector={<CustomStepConnector />}
          sx={{ mb: 4, px: { xs: 0, md: 4 } }}
        >
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel
                StepIconComponent={CustomStepIcon}
                StepIconProps={{
                  icon: step.icon,
                  active: activeStep === index,
                  completed: activeStep > index,
                }}
              >
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                  <Typography
                    variant="subtitle2"
                    fontWeight={600}
                    sx={{ color: "#475569" }}
                  >
                    {step.label}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                    {step.description}
                  </Typography>
                </Box>
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Formulário Principal */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 4 },
            borderRadius: 2,
            border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
            bgcolor: "#ffffff",
          }}
        >
          <form onSubmit={handleSubmit}>
            {/* STEP 1: Departamento */}
            {activeStep === 0 && (
              <Slide direction="right" in mountOnEnter unmountOnExit>
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    gutterBottom
                    sx={{ color: "#334155" }}
                  >
                    Selecione o Departamento
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }} mb={4}>
                    Escolha o departamento responsável pelo seu atendimento
                  </Typography>

                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    {departments?.map((dept, index) => (
                      <Zoom
                        in
                        key={dept.id}
                        style={{ transitionDelay: `${index * 50}ms` }}
                      >
                        <Box sx={{ flex: "1 1 280px", minWidth: 250 }}>
                          <Card
                            elevation={0}
                            sx={{
                              cursor: "pointer",
                              border: `2px solid ${
                                formData.department_id === dept.id
                                  ? "#dc2626"
                                  : alpha("#e2e8f0", 0.8)
                              }`,
                              borderRadius: 2,
                              transition:
                                "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              transform:
                                formData.department_id === dept.id
                                  ? "translateY(-4px)"
                                  : "none",
                              bgcolor:
                                formData.department_id === dept.id
                                  ? alpha("#dc2626", 0.05)
                                  : "#f8fafc",
                              height: "100%",
                              "&:hover": {
                                transform: "translateY(-4px)",
                                borderColor: "#dc2626",
                                boxShadow: theme.shadows[4],
                              },
                            }}
                            onClick={() => handleDepartmentChange(dept.id)}
                          >
                            <CardContent>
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
                                    width: 40,
                                    height: 40,
                                    bgcolor:
                                      formData.department_id === dept.id
                                        ? alpha("#dc2626", 0.1)
                                        : alpha("#94a3b8", 0.1),
                                    color:
                                      formData.department_id === dept.id
                                        ? "#dc2626"
                                        : "#64748b",
                                  }}
                                >
                                  <BusinessIcon />
                                </Avatar>
                                <Typography
                                  fontWeight={700}
                                  variant="body1"
                                  sx={{ color: "#334155" }}
                                >
                                  {dept.name}
                                </Typography>
                              </Box>
                              <Typography
                                variant="caption"
                                sx={{ color: "#94a3b8" }}
                              >
                                {dept.description ||
                                  "Clique para selecionar este departamento"}
                              </Typography>
                              {formData.department_id === dept.id && (
                                <Chip
                                  label="Selecionado"
                                  size="small"
                                  icon={<CheckIcon sx={{ fontSize: 14 }} />}
                                  sx={{
                                    mt: 1.5,
                                    bgcolor: alpha("#10b981", 0.1),
                                    color: "#10b981",
                                  }}
                                />
                              )}
                            </CardContent>
                          </Card>
                        </Box>
                      </Zoom>
                    ))}
                  </Box>

                  {departmentError && formData.department_id && (
                    <Fade in>
                      <Alert severity="warning" sx={{ mt: 3, borderRadius: 2 }}>
                        ⚠️ Este departamento não possui serviços configurados.
                        Entre em contato com o administrador.
                      </Alert>
                    </Fade>
                  )}
                </Box>
              </Slide>
            )}

            {/* STEP 2: Serviço */}
            {activeStep === 1 && (
              <Slide direction="left" in mountOnEnter unmountOnExit>
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    gutterBottom
                    sx={{ color: "#334155" }}
                  >
                    Tipo de Atendimento
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }} mb={4}>
                    Selecione o tipo de serviço que melhor descreve sua
                    solicitação
                  </Typography>

                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    {availableServices.map((service, index) => (
                      <Zoom
                        in
                        key={service.id}
                        style={{ transitionDelay: `${index * 100}ms` }}
                      >
                        <Box sx={{ flex: "1 1 320px", minWidth: 280 }}>
                          <Card
                            elevation={0}
                            sx={{
                              cursor: "pointer",
                              border: `2px solid ${
                                formData.service_type_id === service.id
                                  ? "#dc2626"
                                  : alpha("#e2e8f0", 0.8)
                              }`,
                              borderRadius: 2,
                              transition: "all 0.3s ease",
                              transform:
                                formData.service_type_id === service.id
                                  ? "translateY(-4px)"
                                  : "none",
                              bgcolor:
                                formData.service_type_id === service.id
                                  ? alpha("#dc2626", 0.05)
                                  : "#f8fafc",
                              height: "100%",
                              "&:hover": {
                                transform: "translateY(-4px)",
                                borderColor: "#dc2626",
                              },
                            }}
                            onClick={() => handleServiceChange(service.id)}
                          >
                            <CardContent>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  mb: 1,
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                  }}
                                >
                                  <ServiceIcon
                                    sx={{
                                      color: service.color || "#dc2626",
                                    }}
                                  />
                                  <Typography
                                    fontWeight={700}
                                    sx={{ color: "#334155" }}
                                  >
                                    {service.name}
                                  </Typography>
                                </Box>
                                {service.estimated_resolution_hours && (
                                  <Chip
                                    label={`~${service.estimated_resolution_hours}h`}
                                    size="small"
                                    variant="outlined"
                                  />
                                )}
                              </Box>
                              <Typography
                                variant="body2"
                                sx={{ color: "#64748b" }}
                                mb={1}
                              >
                                {service.description}
                              </Typography>
                              {formData.service_type_id === service.id && (
                                <Chip
                                  label="Selecionado"
                                  size="small"
                                  icon={<CheckIcon sx={{ fontSize: 14 }} />}
                                  sx={{
                                    mt: 1,
                                    bgcolor: alpha("#10b981", 0.1),
                                    color: "#10b981",
                                  }}
                                />
                              )}
                            </CardContent>
                          </Card>
                        </Box>
                      </Zoom>
                    ))}
                  </Box>

                  {/* Subcategorias */}
                  {availableSubcategories.length > 0 && (
                    <Fade in>
                      <Box sx={{ mt: 4 }}>
                        <Typography
                          variant="subtitle1"
                          fontWeight={700}
                          gutterBottom
                          sx={{ color: "#334155" }}
                        >
                          <SubcategoryIcon
                            sx={{ mr: 1, verticalAlign: "middle" }}
                          />
                          Subcategoria
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: "#64748b" }}
                          mb={2}
                        >
                          Selecione uma subcategoria para ajudar a direcionar
                          melhor seu atendimento
                        </Typography>

                        <Box
                          sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}
                        >
                          {availableSubcategories.map((sub) => (
                            <Box key={sub.id}>
                              <Card
                                elevation={0}
                                sx={{
                                  cursor: "pointer",
                                  border: `1px solid ${
                                    formData.service_subcategory_id === sub.id
                                      ? "#dc2626"
                                      : alpha("#e2e8f0", 0.8)
                                  }`,
                                  borderRadius: 2,
                                  transition: "all 0.2s",
                                  bgcolor:
                                    formData.service_subcategory_id === sub.id
                                      ? alpha("#dc2626", 0.05)
                                      : "#f8fafc",
                                  "&:hover": {
                                    borderColor: "#dc2626",
                                  },
                                }}
                                onClick={() =>
                                  setFormData({
                                    ...formData,
                                    service_subcategory_id: sub.id,
                                  })
                                }
                              >
                                <CardContent sx={{ py: 1.5 }}>
                                  <Typography
                                    variant="body2"
                                    fontWeight={500}
                                    sx={{ color: "#475569" }}
                                  >
                                    {sub.name}
                                  </Typography>
                                  {sub.description && (
                                    <Typography
                                      variant="caption"
                                      sx={{ color: "#94a3b8" }}
                                    >
                                      {sub.description}
                                    </Typography>
                                  )}
                                </CardContent>
                              </Card>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    </Fade>
                  )}

                  {selectedServiceConfig?.requires_attachment && (
                    <Alert severity="info" sx={{ mt: 3, borderRadius: 2 }}>
                      📎 Este serviço requer anexo. Prepare os arquivos
                      necessários para o próximo passo.
                    </Alert>
                  )}
                </Box>
              </Slide>
            )}

            {/* STEP 3: Detalhes */}
            {activeStep === 2 && (
              <Slide direction="up" in mountOnEnter unmountOnExit>
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    gutterBottom
                    sx={{ color: "#334155" }}
                  >
                    Detalhes da Solicitação
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }} mb={4}>
                    Forneça o máximo de detalhes possível para um atendimento
                    mais rápido
                  </Typography>

                  {/* Resumo da Seleção */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      mb: 3,
                      borderRadius: 2,
                      bgcolor: alpha("#f8fafc", 0.8),
                      border: `1px solid ${alpha("#e2e8f0", 0.8)}`,
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      gutterBottom
                      sx={{ color: "#475569" }}
                    >
                      📋 Resumo da Seleção
                    </Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                      <Chip
                        icon={<BusinessIcon />}
                        label={
                          departments?.find(
                            (d) => d.id === formData.department_id,
                          )?.name
                        }
                        size="small"
                      />
                      <Chip
                        icon={<ServiceIcon />}
                        label={
                          availableServices.find(
                            (s) => s.id === formData.service_type_id,
                          )?.name
                        }
                        size="small"
                        color="primary"
                      />
                      {formData.service_subcategory_id && (
                        <Chip
                          icon={<VerifiedIcon />}
                          label={
                            availableSubcategories.find(
                              (s) => s.id === formData.service_subcategory_id,
                            )?.name
                          }
                          size="small"
                          color="success"
                        />
                      )}
                    </Box>
                  </Paper>

                  <TextField
                    fullWidth
                    label="Título do Ticket"
                    name="title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [e.target.name]: e.target.value,
                      })
                    }
                    required
                    margin="normal"
                    placeholder="Ex: Não consigo acessar o sistema"
                    InputProps={{
                      startAdornment: (
                        <LabelIcon sx={{ mr: 1, color: "#94a3b8" }} />
                      ),
                    }}
                    sx={{ mb: 2 }}
                  />

                  <TextField
                    fullWidth
                    label="Descrição Detalhada"
                    name="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [e.target.name]: e.target.value,
                      })
                    }
                    required
                    margin="normal"
                    multiline
                    rows={6}
                    placeholder="Descreva detalhadamente o problema ou solicitação. Inclua:\n• Passos para reproduzir\n• Mensagens de erro (se houver)\n• Impacto no trabalho\n• Anexos relevantes"
                    InputProps={{
                      startAdornment: (
                        <DescriptionIcon
                          sx={{
                            mr: 1,
                            color: "#94a3b8",
                            alignSelf: "flex-start",
                            mt: 1,
                          }}
                        />
                      ),
                    }}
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
                    disabled={
                      selectedServiceConfig?.requires_priority_override ===
                      false
                    }
                    helperText={
                      selectedServiceConfig?.requires_priority_override ===
                      false
                        ? "A prioridade é definida automaticamente para este tipo de serviço"
                        : "Prioridade define o tempo de resposta do SLA"
                    }
                  >
                    <MenuItem value="low">
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <span>🔵</span> Baixa - Sem urgência, posso aguardar
                      </Box>
                    </MenuItem>
                    <MenuItem value="medium">
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <span>🟡</span> Média - Importante, mas não urgente
                      </Box>
                    </MenuItem>
                    <MenuItem value="high">
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <span>🟠</span> Alta - Impacto significativo
                      </Box>
                    </MenuItem>
                    <MenuItem value="urgent">
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <span>🔴</span> Urgente - Paralisação crítica
                      </Box>
                    </MenuItem>
                  </TextField>

                  {selectedServiceConfig?.estimated_resolution_hours && (
                    <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                      ⏱️ Tempo estimado para resolução: ~
                      {selectedServiceConfig.estimated_resolution_hours} horas
                    </Alert>
                  )}

                  <Alert
                    severity="success"
                    sx={{
                      mt: 2,
                      borderRadius: 2,
                      bgcolor: alpha("#10b981", 0.05),
                    }}
                  >
                    <Typography variant="body2" sx={{ color: "#475569" }}>
                      ✅ <strong>Próximos passos:</strong> Após criar o ticket,
                      nossa equipe de suporte entrará em contato em breve. Você
                      receberá notificações por email quando houver
                      atualizações.
                      {formData.priority === "urgent" && (
                        <strong>
                          {" "}
                          ⚠️ Tickets urgentes têm prioridade máxima e serão
                          atendidos em até 1 hora!
                        </strong>
                      )}
                    </Typography>
                  </Alert>
                </Box>
              </Slide>
            )}

            {/* Botões de Navegação */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                justifyContent: "space-between",
                alignItems: "center",
                mt: 4,
                pt: 3,
                borderTop: `1px solid ${alpha("#e2e8f0", 0.8)}`,
              }}
            >
              <Box>
                {activeStep > 0 && (
                  <Button
                    variant="outlined"
                    onClick={handleBack}
                    startIcon={<ArrowBackIcon />}
                    sx={{
                      borderRadius: 2,
                      borderColor: "#cbd5e1",
                      color: "#475569",
                    }}
                  >
                    Voltar
                  </Button>
                )}
              </Box>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                  variant="text"
                  onClick={() => navigate("/tickets")}
                  sx={{ borderRadius: 2, color: "#64748b" }}
                >
                  Cancelar
                </Button>
                {activeStep < 2 ? (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      borderRadius: 2,
                      bgcolor: "#dc2626",
                      "&:hover": { bgcolor: "#b91c1c" },
                      px: 4,
                    }}
                  >
                    Próximo
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || !canSubmit}
                    endIcon={!isSubmitting && <SendIcon />}
                    sx={{
                      borderRadius: 2,
                      bgcolor: "#dc2626",
                      "&:hover": { bgcolor: "#b91c1c" },
                      px: 4,
                      position: "relative",
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <CircularProgress
                          size={20}
                          sx={{ mr: 1, color: "white" }}
                        />
                        Criando...
                      </>
                    ) : (
                      "Criar Ticket"
                    )}
                  </Button>
                )}
              </Box>
            </Box>
          </form>
        </Paper>
      </Box>
    </Fade>
  );
};

export default UserTicketCreate;
