// pages/auth/Login.js
import React, { useState } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  Divider,
  Tab,
  Tabs,
} from "@mui/material";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";

const Login = () => {
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    ad_username: "",
    ad_password: "",
  });
  const [error, setError] = useState("");
  const { login, loginWithSSO } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    let success;
    if (tabValue === 0) {
      success = await login(formData.email, formData.password);
    } else {
      success = await loginWithSSO(formData.ad_username, formData.ad_password);
    }

    if (!success) {
      setError("Credenciais inválidas. Tente novamente.");
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={24}
          sx={{
            p: 4,
            borderRadius: 4,
            backgroundColor: "background.paper",
          }}
        >
          <Box textAlign="center" mb={4}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              <span style={{ color: "#dc2626" }}>Ticket</span>Flow
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Sistema de Gerenciamento de Tickets
            </Typography>
          </Box>

          <Tabs
            value={tabValue}
            onChange={(e, v) => setTabValue(v)}
            sx={{ mb: 3 }}
          >
            <Tab label="Login Padrão" />
            <Tab label="Login SSO (AD)" />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            {tabValue === 0 ? (
              <>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="Senha"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  sx={{ mb: 3 }}
                />
              </>
            ) : (
              <>
                <TextField
                  fullWidth
                  label="Usuário AD"
                  name="ad_username"
                  value={formData.ad_username}
                  onChange={handleChange}
                  required
                  sx={{ mb: 2 }}
                  helperText="Ex: joao.silva"
                />
                <TextField
                  fullWidth
                  label="Senha AD"
                  name="ad_password"
                  type="password"
                  value={formData.ad_password}
                  onChange={handleChange}
                  required
                  sx={{ mb: 3 }}
                />
              </>
            )}

            <Button
              fullWidth
              type="submit"
              variant="contained"
              sx={{
                bgcolor: "#dc2626",
                "&:hover": { bgcolor: "#b91c1c" },
                py: 1.5,
                fontSize: "1rem",
              }}
            >
              Entrar
            </Button>
          </form>

          <Divider sx={{ my: 3 }}>ou</Divider>

          <Typography textAlign="center" variant="body2">
            Não tem uma conta?{" "}
            <Link
              to="/register"
              style={{ color: "#dc2626", textDecoration: "none" }}
            >
              Cadastre-se
            </Link>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
