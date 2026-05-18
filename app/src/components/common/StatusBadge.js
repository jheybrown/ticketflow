import React from "react";
import { Chip } from "@mui/material";

const StatusBadge = ({ status, type = "status", size = "small" }) => {
  const getConfig = () => {
    // Status de ticket
    if (type === "status") {
      const configs = {
        open: { label: "Aberto", color: "#f59e0b", bgColor: "#fef3c7" },
        in_progress: {
          label: "Em Andamento",
          color: "#3b82f6",
          bgColor: "#dbeafe",
        },
        resolved: { label: "Resolvido", color: "#10b981", bgColor: "#d1fae5" },
        closed: { label: "Fechado", color: "#64748b", bgColor: "#f1f5f9" },
        waiting_customer: {
          label: "Aguardando",
          color: "#8b5cf6",
          bgColor: "#ede9fe",
        },
        active: { label: "Ativo", color: "#10b981", bgColor: "#d1fae5" },
        inactive: { label: "Inativo", color: "#dc2626", bgColor: "#fee2e2" },
      };
      return (
        configs[status] || {
          label: status,
          color: "#64748b",
          bgColor: "#f1f5f9",
        }
      );
    }

    // Prioridades
    if (type === "priority") {
      const configs = {
        urgent: { label: "Urgente", color: "#dc2626", bgColor: "#fee2e2" },
        high: { label: "Alta", color: "#f97316", bgColor: "#fff7ed" },
        medium: { label: "Média", color: "#eab308", bgColor: "#fefce8" },
        low: { label: "Baixa", color: "#10b981", bgColor: "#ecfdf5" },
      };
      return (
        configs[status] || {
          label: status,
          color: "#64748b",
          bgColor: "#f1f5f9",
        }
      );
    }

    // Roles
    if (type === "role") {
      const configs = {
        admin: { label: "Admin", color: "#dc2626", bgColor: "#fee2e2" },
        supervisor: {
          label: "Supervisor",
          color: "#f59e0b",
          bgColor: "#fef3c7",
        },
        agent: { label: "Agente", color: "#10b981", bgColor: "#d1fae5" },
        user: { label: "Usuário", color: "#6366f1", bgColor: "#e0e7ff" },
      };
      return (
        configs[status] || {
          label: status,
          color: "#64748b",
          bgColor: "#f1f5f9",
        }
      );
    }

    return { label: status, color: "#64748b", bgColor: "#f1f5f9" };
  };

  const config = getConfig();

  return (
    <Chip
      label={config.label}
      size={size}
      sx={{
        bgcolor: config.bgColor,
        color: config.color,
        fontWeight: 500,
        fontSize: size === "small" ? "0.7rem" : "0.8rem",
        height: size === "small" ? 24 : 32,
      }}
    />
  );
};

export default StatusBadge;
