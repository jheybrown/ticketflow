// Settings.js - Configurações do Sistema (unificado)
import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Card,
  CardContent,
  CircularProgress,
  Tab,
  Tabs,
  MenuItem,
  Chip,
} from "@mui/material";
import {
  Save as SaveIcon,
  Security as SecurityIcon,
  Email as EmailIcon,
  Business as BusinessIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  ExtensionSharp as TestIcon,
  Storage as StorageIcon,
  Backup as BackupIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../services/api";

const Settings = () => {
  const [tabValue, setTabValue] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  const [settings, setSettings] = useState({
    // Configurações Gerais
    system_name: "TicketFlow",
    system_email: "support@ticketing.com",
    timezone: "America/Sao_Paulo",
    date_format: "DD/MM/YYYY",
    language: "pt-BR",

    // Configurações de Tickets
    ticket_auto_assign: true,
    allow_attachments: true,
    max_attachment_size_mb: 10,
    default_ticket_priority: "medium",
    allow_guest_tickets: false,

    // Configurações de Email
    email_notifications_enabled: true,
    smtp_host: "",
    smtp_port: 587,
    smtp_user: "",
    smtp_pass: "",
    smtp_secure: false,
    email_from_name: "TicketFlow",

    // Configurações de SSO
    sso_enabled: false,
    sso_ldap_url: "",
    sso_ldap_base_dn: "",
    sso_ldap_user_attribute: "uid",
    sso_auto_create_users: true,
    sso_default_role: "user",

    // Notificações
    notify_on_ticket_created: true,
    notify_on_ticket_assigned: true,
    notify_on_status_change: true,
    notify_on_comment: true,
    notify_sla_warning: true,
    notify_sla_breached: true,

    // Segurança
    session_timeout_minutes: 60,
    max_login_attempts: 5,
    password_expiry_days: 90,
    two_factor_auth: false,

    // Backup
    auto_backup_enabled: false,
    backup_frequency: "daily",
    backup_retention_days: 30,
  });

  const { data: systemSettings, isLoading } = useQuery({
    queryKey: ["system-settings"],
    queryFn: async () => {
      try {
        const response = await api.get("/settings");
        if (response.data) {
          setSettings((prev) => ({ ...prev, ...response.data }));
        }
        return response.data;
      } catch (error) {
        console.log("Usando configurações padrão");
        return settings;
      }
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post("/settings", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Configurações salvas com sucesso!");
      queryClient.invalidateQueries(["system-settings"]);
      setSaving(false);
    },
    onError: () => {
      toast.error("Erro ao salvar configurações");
      setSaving(false);
    },
  });

  const testEmailMutation = useMutation({
    mutationFn: async (email) => {
      const response = await api.post("/test-email", { email });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Email de teste enviado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao enviar email de teste");
    },
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    updateSettingsMutation.mutate(settings);
  };

  const handleTestEmail = () => {
    if (!testEmail) {
      toast.error("Digite um email para teste");
      return;
    }
    testEmailMutation.mutate(testEmail);
  };

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress sx={{ color: "#dc2626" }} />
      </Box>
    );
  }

  const tabs = [
    { label: "Geral", icon: <SettingsIcon /> },
    { label: "Tickets", icon: <BusinessIcon /> },
    { label: "Email", icon: <EmailIcon /> },
    { label: "SSO/AD", icon: <SecurityIcon /> },
    { label: "Notificações", icon: <NotificationsIcon /> },
    { label: "Segurança", icon: <SecurityIcon /> },
    { label: "Backup", icon: <BackupIcon /> },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Configurações do Sistema
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4}>
        Gerencie as configurações gerais do sistema, email, SSO e muito mais
      </Typography>

      <Paper sx={{ borderRadius: 3, overflow: "hidden" }}>
        <Tabs
          value={tabValue}
          onChange={(e, v) => setTabValue(v)}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "#f8fafc",
            "& .MuiTab-root.Mui-selected": { color: "#dc2626" },
            "& .MuiTabs-indicator": { backgroundColor: "#dc2626" },
          }}
          variant="scrollable"
          scrollButtons="auto"
        >
          {tabs.map((tab, index) => (
            <Tab
              key={index}
              label={tab.label}
              icon={tab.icon}
              iconPosition="start"
            />
          ))}
        </Tabs>

        <Box sx={{ p: 3 }}>
          <form onSubmit={handleSubmit}>
            {/* ==================== ABA GERAL ==================== */}
            {tabValue === 0 && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Informações Básicas
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Nome do Sistema"
                      name="system_name"
                      value={settings.system_name}
                      onChange={handleChange}
                      margin="normal"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Email do Sistema"
                      name="system_email"
                      type="email"
                      value={settings.system_email}
                      onChange={handleChange}
                      margin="normal"
                      helperText="Email usado para enviar notificações"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      select
                      label="Timezone"
                      name="timezone"
                      value={settings.timezone}
                      onChange={handleChange}
                      margin="normal"
                    >
                      <MenuItem value="America/Sao_Paulo">
                        Brasil (São Paulo)
                      </MenuItem>
                      <MenuItem value="America/New_York">
                        EUA (Nova York)
                      </MenuItem>
                      <MenuItem value="Europe/London">
                        Reino Unido (Londres)
                      </MenuItem>
                      <MenuItem value="UTC">UTC</MenuItem>
                    </TextField>
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      select
                      label="Formato de Data"
                      name="date_format"
                      value={settings.date_format}
                      onChange={handleChange}
                      margin="normal"
                    >
                      <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                      <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                      <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                    </TextField>
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      select
                      label="Idioma"
                      name="language"
                      value={settings.language}
                      onChange={handleChange}
                      margin="normal"
                    >
                      <MenuItem value="pt-BR">Português (Brasil)</MenuItem>
                      <MenuItem value="en-US">English (US)</MenuItem>
                      <MenuItem value="es">Español</MenuItem>
                    </TextField>
                  </Box>
                </Box>
              </Box>
            )}

            {/* ==================== ABA TICKETS ==================== */}
            {tabValue === 1 && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Configurações de Tickets
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.ticket_auto_assign}
                          onChange={handleChange}
                          name="ticket_auto_assign"
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#dc2626",
                            },
                          }}
                        />
                      }
                      label="Atribuir tickets automaticamente"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.allow_attachments}
                          onChange={handleChange}
                          name="allow_attachments"
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#dc2626",
                            },
                          }}
                        />
                      }
                      label="Permitir anexos em tickets"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.allow_guest_tickets}
                          onChange={handleChange}
                          name="allow_guest_tickets"
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#dc2626",
                            },
                          }}
                        />
                      }
                      label="Permitir tickets de convidados"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Tamanho máximo de anexo (MB)"
                      name="max_attachment_size_mb"
                      type="number"
                      value={settings.max_attachment_size_mb}
                      onChange={handleChange}
                      margin="normal"
                      disabled={!settings.allow_attachments}
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      select
                      label="Prioridade padrão"
                      name="default_ticket_priority"
                      value={settings.default_ticket_priority}
                      onChange={handleChange}
                      margin="normal"
                    >
                      <MenuItem value="low">Baixa</MenuItem>
                      <MenuItem value="medium">Média</MenuItem>
                      <MenuItem value="high">Alta</MenuItem>
                      <MenuItem value="urgent">Urgente</MenuItem>
                    </TextField>
                  </Box>
                </Box>
              </Box>
            )}

            {/* ==================== ABA EMAIL ==================== */}
            {tabValue === 2 && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Configurações de Email (SMTP)
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Configure o servidor SMTP para enviar notificações por email.
                  Use Mailtrap.io ou Ethereal.email para testes.
                </Alert>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Servidor SMTP"
                      name="smtp_host"
                      value={settings.smtp_host}
                      onChange={handleChange}
                      margin="normal"
                      placeholder="smtp.gmail.com"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 150px" }}>
                    <TextField
                      fullWidth
                      label="Porta"
                      name="smtp_port"
                      type="number"
                      value={settings.smtp_port}
                      onChange={handleChange}
                      margin="normal"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Email do Remetente"
                      name="smtp_user"
                      value={settings.smtp_user}
                      onChange={handleChange}
                      margin="normal"
                      placeholder="seu@email.com"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Nome do Remetente"
                      name="email_from_name"
                      value={settings.email_from_name}
                      onChange={handleChange}
                      margin="normal"
                      placeholder="TicketFlow"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Senha"
                      name="smtp_pass"
                      type={showPassword ? "text" : "password"}
                      value={settings.smtp_pass}
                      onChange={handleChange}
                      margin="normal"
                      InputProps={{
                        endAdornment: (
                          <Button
                            size="small"
                            onClick={() => setShowPassword(!showPassword)}
                            sx={{ minWidth: "auto" }}
                          >
                            {showPassword ? (
                              <VisibilityOffIcon />
                            ) : (
                              <VisibilityIcon />
                            )}
                          </Button>
                        ),
                      }}
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.smtp_secure}
                          onChange={handleChange}
                          name="smtp_secure"
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#dc2626",
                            },
                          }}
                        />
                      }
                      label="Usar SSL/TLS"
                    />
                  </Box>
                </Box>

                <Divider sx={{ my: 3 }} />

                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Testar Configuração
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 2,
                    alignItems: "flex-start",
                  }}
                >
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Email para teste"
                      type="email"
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      margin="normal"
                      placeholder="teste@exemplo.com"
                    />
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    <Button
                      variant="outlined"
                      startIcon={<TestIcon />}
                      onClick={handleTestEmail}
                      disabled={testEmailMutation.isPending}
                    >
                      Enviar Teste
                    </Button>
                  </Box>
                </Box>
              </Box>
            )}

            {/* ==================== ABA SSO/AD ==================== */}
            {tabValue === 3 && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Single Sign-On (SSO) com Active Directory
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Habilite o SSO para permitir login usando credenciais do
                  Active Directory.
                </Alert>

                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.sso_enabled}
                      onChange={handleChange}
                      name="sso_enabled"
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc2626",
                        },
                      }}
                    />
                  }
                  label="Habilitar SSO com Active Directory"
                />

                {settings.sso_enabled && (
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 3, mt: 3 }}
                  >
                    <Box sx={{ flex: "1 1 100%" }}>
                      <TextField
                        fullWidth
                        label="URL do Servidor LDAP"
                        name="sso_ldap_url"
                        value={settings.sso_ldap_url}
                        onChange={handleChange}
                        margin="normal"
                        placeholder="ldap://ldap.company.com"
                      />
                    </Box>
                    <Box sx={{ flex: "1 1 100%" }}>
                      <TextField
                        fullWidth
                        label="Base DN"
                        name="sso_ldap_base_dn"
                        value={settings.sso_ldap_base_dn}
                        onChange={handleChange}
                        margin="normal"
                        placeholder="dc=company,dc=com"
                      />
                    </Box>
                    <Box sx={{ flex: "1 1 300px" }}>
                      <TextField
                        fullWidth
                        label="Atributo do usuário"
                        name="sso_ldap_user_attribute"
                        value={settings.sso_ldap_user_attribute}
                        onChange={handleChange}
                        margin="normal"
                        placeholder="uid"
                      />
                    </Box>
                    <Box sx={{ flex: "1 1 300px" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={settings.sso_auto_create_users}
                            onChange={handleChange}
                            name="sso_auto_create_users"
                          />
                        }
                        label="Criar usuários automaticamente"
                      />
                    </Box>
                    <Box sx={{ flex: "1 1 300px" }}>
                      <TextField
                        fullWidth
                        select
                        label="Role padrão para novos usuários"
                        name="sso_default_role"
                        value={settings.sso_default_role}
                        onChange={handleChange}
                        margin="normal"
                      >
                        <MenuItem value="user">Usuário</MenuItem>
                        <MenuItem value="agent">Agente</MenuItem>
                      </TextField>
                    </Box>
                  </Box>
                )}
              </Box>
            )}

            {/* ==================== ABA NOTIFICAÇÕES ==================== */}
            {tabValue === 4 && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Notificações do Sistema
                </Typography>

                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.email_notifications_enabled}
                      onChange={handleChange}
                      name="email_notifications_enabled"
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc2626",
                        },
                      }}
                    />
                  }
                  label="Habilitar notificações por email"
                />

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 2 }}>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.notify_on_ticket_created}
                          onChange={handleChange}
                          name="notify_on_ticket_created"
                          disabled={!settings.email_notifications_enabled}
                        />
                      }
                      label="Ticket criado"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.notify_on_ticket_assigned}
                          onChange={handleChange}
                          name="notify_on_ticket_assigned"
                          disabled={!settings.email_notifications_enabled}
                        />
                      }
                      label="Ticket atribuído"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.notify_on_status_change}
                          onChange={handleChange}
                          name="notify_on_status_change"
                          disabled={!settings.email_notifications_enabled}
                        />
                      }
                      label="Status alterado"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.notify_on_comment}
                          onChange={handleChange}
                          name="notify_on_comment"
                          disabled={!settings.email_notifications_enabled}
                        />
                      }
                      label="Novo comentário"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.notify_sla_warning}
                          onChange={handleChange}
                          name="notify_sla_warning"
                          disabled={!settings.email_notifications_enabled}
                        />
                      }
                      label="Alerta de SLA (próximo do vencimento)"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.notify_sla_breached}
                          onChange={handleChange}
                          name="notify_sla_breached"
                          disabled={!settings.email_notifications_enabled}
                        />
                      }
                      label="SLA violado"
                    />
                  </Box>
                </Box>
              </Box>
            )}

            {/* ==================== ABA SEGURANÇA ==================== */}
            {tabValue === 5 && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Configurações de Segurança
                </Typography>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Tempo de sessão (minutos)"
                      name="session_timeout_minutes"
                      type="number"
                      value={settings.session_timeout_minutes}
                      onChange={handleChange}
                      margin="normal"
                      helperText="Tempo de inatividade antes de encerrar a sessão"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Máximo de tentativas de login"
                      name="max_login_attempts"
                      type="number"
                      value={settings.max_login_attempts}
                      onChange={handleChange}
                      margin="normal"
                      helperText="Número de tentativas antes de bloquear"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <TextField
                      fullWidth
                      label="Expiração de senha (dias)"
                      name="password_expiry_days"
                      type="number"
                      value={settings.password_expiry_days}
                      onChange={handleChange}
                      margin="normal"
                      helperText="0 = nunca expira"
                    />
                  </Box>
                  <Box sx={{ flex: "1 1 300px" }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.two_factor_auth}
                          onChange={handleChange}
                          name="two_factor_auth"
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#dc2626",
                            },
                          }}
                        />
                      }
                      label="Autenticação de dois fatores (2FA)"
                    />
                  </Box>
                </Box>
              </Box>
            )}

            {/* ==================== ABA BACKUP ==================== */}
            {tabValue === 6 && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Configurações de Backup
                </Typography>

                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.auto_backup_enabled}
                      onChange={handleChange}
                      name="auto_backup_enabled"
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc2626",
                        },
                      }}
                    />
                  }
                  label="Habilitar backup automático"
                />

                {settings.auto_backup_enabled && (
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 3, mt: 2 }}
                  >
                    <Box sx={{ flex: "1 1 300px" }}>
                      <TextField
                        fullWidth
                        select
                        label="Frequência de backup"
                        name="backup_frequency"
                        value={settings.backup_frequency}
                        onChange={handleChange}
                        margin="normal"
                      >
                        <MenuItem value="daily">Diário</MenuItem>
                        <MenuItem value="weekly">Semanal</MenuItem>
                        <MenuItem value="monthly">Mensal</MenuItem>
                      </TextField>
                    </Box>
                    <Box sx={{ flex: "1 1 300px" }}>
                      <TextField
                        fullWidth
                        label="Retenção de backups (dias)"
                        name="backup_retention_days"
                        type="number"
                        value={settings.backup_retention_days}
                        onChange={handleChange}
                        margin="normal"
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            )}

            {/* Botões de ação */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 2,
                mt: 4,
                pt: 2,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              <Button
                variant="outlined"
                onClick={() => window.location.reload()}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={saving}
                sx={{ bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }}
              >
                {saving ? (
                  <CircularProgress size={24} />
                ) : (
                  "Salvar Configurações"
                )}
              </Button>
            </Box>
          </form>
        </Box>
      </Paper>
    </Box>
  );
};

export default Settings;
