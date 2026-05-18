import api from "./api";

const reportService = {
  async getDashboardStats() {
    try {
      const response = await api.get("/reports/dashboard");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar estatísticas do dashboard:", error);
      // Retornar dados mockados para desenvolvimento
      return {
        total_tickets: 156,
        open_tickets: 42,
        resolved_today: 18,
        avg_resolution_hours: 12.5,
        tickets_by_status: [
          { status: "Aberto", count: 42 },
          { status: "Em Andamento", count: 28 },
          { status: "Resolvido", count: 86 },
        ],
        tickets_by_priority: [
          { priority: "Urgente", count: 8 },
          { priority: "Alta", count: 15 },
          { priority: "Média", count: 35 },
          { priority: "Baixa", count: 42 },
        ],
      };
    }
  },

  async getTicketReport(params) {
    try {
      const response = await api.get("/reports/tickets", { params });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar relatório de tickets:", error);
      return [];
    }
  },

  async getAgentPerformance() {
    try {
      const response = await api.get("/reports/agent-performance");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar performance dos agentes:", error);
      return [];
    }
  },

  async exportTicketsCSV(params) {
    try {
      const response = await api.get("/reports/tickets/export", {
        params,
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao exportar tickets:", error);
      throw error;
    }
  },

  async getSLAPerformance() {
    try {
      const response = await api.get("/reports/sla-performance");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar performance SLA:", error);
      return [
        { priority: "urgent", compliance: 85, total: 40, breached: 6 },
        { priority: "high", compliance: 78, total: 65, breached: 14 },
        { priority: "medium", compliance: 92, total: 120, breached: 10 },
        { priority: "low", compliance: 95, total: 80, breached: 4 },
      ];
    }
  },
};

export default reportService;
