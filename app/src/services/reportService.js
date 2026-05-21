// services/reportService.js
import api from "./api";

const reportService = {
  // ==================== DASHBOARD STATS ====================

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
          { status: "open", count: 42, label: "Aberto" },
          { status: "in_progress", count: 28, label: "Em Andamento" },
          { status: "resolved", count: 86, label: "Resolvido" },
        ],
        tickets_by_priority: [
          { priority: "urgent", count: 8, label: "Urgente" },
          { priority: "high", count: 15, label: "Alta" },
          { priority: "medium", count: 35, label: "Média" },
          { priority: "low", count: 42, label: "Baixa" },
        ],
      };
    }
  },

  // ==================== TICKET REPORTS ====================

  async getTicketReport(params) {
    try {
      const response = await api.get("/reports/tickets", { params });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar relatório de tickets:", error);
      return [];
    }
  },

  async getTicketDetailsReport(startDate, endDate, departmentId = null) {
    try {
      const params = { startDate, endDate };
      if (departmentId) params.department_id = departmentId;
      const response = await api.get("/reports/tickets/details", { params });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar detalhes dos tickets:", error);
      return [];
    }
  },

  // ==================== AGENT PERFORMANCE ====================

  async getAgentPerformance() {
    try {
      const response = await api.get("/reports/agent-performance");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar performance dos agentes:", error);
      return [
        {
          id: 1,
          name: "João Silva",
          resolved_count: 45,
          avg_resolution_hours: 3.2,
          satisfaction_rate: 4.8,
          active_tickets: 5,
        },
        {
          id: 2,
          name: "Maria Santos",
          resolved_count: 38,
          avg_resolution_hours: 4.1,
          satisfaction_rate: 4.6,
          active_tickets: 3,
        },
        {
          id: 3,
          name: "Pedro Costa",
          resolved_count: 32,
          avg_resolution_hours: 5.5,
          satisfaction_rate: 4.4,
          active_tickets: 7,
        },
      ];
    }
  },

  async getAgentDetailPerformance(agentId, startDate, endDate) {
    try {
      const response = await api.get(`/reports/agent-performance/${agentId}`, {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar performance detalhada do agente:", error);
      return null;
    }
  },

  // ==================== SLA PERFORMANCE ====================

  async getSLAPerformance() {
    try {
      const response = await api.get("/reports/sla-performance");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar performance SLA:", error);
      return [
        { priority: "urgent", compliance: 85, total: 40, breached: 6, met: 34 },
        { priority: "high", compliance: 78, total: 65, breached: 14, met: 51 },
        {
          priority: "medium",
          compliance: 92,
          total: 120,
          breached: 10,
          met: 110,
        },
        { priority: "low", compliance: 95, total: 80, breached: 4, met: 76 },
      ];
    }
  },

  async getSLADetailsByDepartment(departmentId) {
    try {
      const response = await api.get(
        `/reports/sla-performance/department/${departmentId}`,
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar SLA por departamento:", error);
      return [];
    }
  },

  // ==================== DEPARTMENT REPORTS ====================

  async getDepartmentPerformance() {
    try {
      const response = await api.get("/reports/department-performance");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar performance dos departamentos:", error);
      return [
        {
          id: 1,
          name: "Suporte Técnico",
          total_tickets: 120,
          resolved_tickets: 98,
          avg_resolution_hours: 4.5,
          satisfaction: 4.6,
        },
        {
          id: 2,
          name: "Financeiro",
          total_tickets: 45,
          resolved_tickets: 40,
          avg_resolution_hours: 8.2,
          satisfaction: 4.3,
        },
        {
          id: 3,
          name: "RH",
          total_tickets: 32,
          resolved_tickets: 28,
          avg_resolution_hours: 12.5,
          satisfaction: 4.5,
        },
      ];
    }
  },

  async getDepartmentTicketTrend(departmentId, days = 30) {
    try {
      const response = await api.get(
        `/reports/department-trend/${departmentId}`,
        {
          params: { days },
        },
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar tendência de tickets:", error);
      return [];
    }
  },

  // ==================== SERVICE PERFORMANCE REPORTS ====================

  async getServicePerformance(params) {
    try {
      const response = await api.get("/reports/service-performance", {
        params,
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar performance dos serviços:", error);
      // Return mock data for development
      return {
        by_service: [
          {
            service_name: "Request Support",
            service_id: 1,
            total: 45,
            avg_resolution_hours: 4.2,
            satisfaction: 4.5,
            open_tickets: 8,
            resolved_tickets: 37,
          },
          {
            service_name: "Register Incident",
            service_id: 2,
            total: 23,
            avg_resolution_hours: 2.8,
            satisfaction: 4.2,
            open_tickets: 5,
            resolved_tickets: 18,
          },
          {
            service_name: "Request New Service",
            service_id: 3,
            total: 12,
            avg_resolution_hours: 12.5,
            satisfaction: 4.8,
            open_tickets: 3,
            resolved_tickets: 9,
          },
          {
            service_name: "Change Request",
            service_id: 4,
            total: 8,
            avg_resolution_hours: 8.0,
            satisfaction: 4.4,
            open_tickets: 2,
            resolved_tickets: 6,
          },
          {
            service_name: "General Inquiry",
            service_id: 5,
            total: 28,
            avg_resolution_hours: 1.5,
            satisfaction: 4.9,
            open_tickets: 2,
            resolved_tickets: 26,
          },
        ],
        by_subcategory: [
          {
            subcategory: "Payroll Issue",
            total: 8,
            avg_resolution_hours: 3.5,
            service_name: "Request Support",
          },
          {
            subcategory: "Computer Issue",
            total: 15,
            avg_resolution_hours: 2.5,
            service_name: "Register Incident",
          },
          {
            subcategory: "Network Outage",
            total: 5,
            avg_resolution_hours: 1.5,
            service_name: "Register Incident",
          },
          {
            subcategory: "Budget Adjustment",
            total: 4,
            avg_resolution_hours: 10.0,
            service_name: "Request New Service",
          },
          {
            subcategory: "Vendor Registration",
            total: 3,
            avg_resolution_hours: 8.5,
            service_name: "Request New Service",
          },
          {
            subcategory: "Password Reset",
            total: 12,
            avg_resolution_hours: 1.0,
            service_name: "Request Support",
          },
        ],
        sla_compliance_by_service: [
          { service: "Request Support", compliance: 92, met: 41, total: 45 },
          { service: "Register Incident", compliance: 88, met: 20, total: 23 },
          {
            service: "Request New Service",
            compliance: 95,
            met: 11,
            total: 12,
          },
          { service: "Change Request", compliance: 85, met: 7, total: 8 },
          { service: "General Inquiry", compliance: 98, met: 27, total: 28 },
        ],
        trend: [
          { month: "Jan", total: 28, avg_resolution: 4.5 },
          { month: "Fev", total: 32, avg_resolution: 4.2 },
          { month: "Mar", total: 35, avg_resolution: 4.0 },
          { month: "Abr", total: 30, avg_resolution: 3.8 },
          { month: "Mai", total: 38, avg_resolution: 3.5 },
          { month: "Jun", total: 42, avg_resolution: 3.2 },
        ],
      };
    }
  },

  async getServiceDistribution(startDate, endDate) {
    try {
      const response = await api.get("/reports/service-distribution", {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar distribuição de serviços:", error);
      return [
        { service_name: "Request Support", count: 45, percentage: 38 },
        { service_name: "Register Incident", count: 23, percentage: 19 },
        { service_name: "Request New Service", count: 12, percentage: 10 },
        { service_name: "General Inquiry", count: 28, percentage: 24 },
        { service_name: "Change Request", count: 8, percentage: 7 },
      ];
    }
  },

  async getSubcategoryUsage(serviceTypeId, startDate, endDate) {
    try {
      const response = await api.get(
        `/reports/subcategory-usage/${serviceTypeId}`,
        {
          params: { startDate, endDate },
        },
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar uso de subcategorias:", error);
      return [
        { subcategory: "Payroll Issue", count: 8, avg_resolution_hours: 3.5 },
        {
          subcategory: "Invoice Clarification",
          count: 6,
          avg_resolution_hours: 2.8,
        },
        {
          subcategory: "Budget Adjustment",
          count: 4,
          avg_resolution_hours: 10.0,
        },
        {
          subcategory: "Vendor Registration",
          count: 3,
          avg_resolution_hours: 8.5,
        },
      ];
    }
  },

  async getServiceSLACompliance(serviceTypeId, startDate, endDate) {
    try {
      const response = await api.get(`/reports/service-sla/${serviceTypeId}`, {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar SLA do serviço:", error);
      return {
        compliance_rate: 88,
        total_tickets: 45,
        met_sla: 40,
        breached_sla: 5,
        avg_response_time: 2.5,
        avg_resolution_time: 4.2,
      };
    }
  },

  // ==================== EXPORT FUNCTIONS ====================

  async exportTicketsCSV(params) {
    try {
      const response = await api.get("/reports/tickets/export", {
        params,
        responseType: "blob",
      });

      // Criar link para download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `tickets_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error("Erro ao exportar tickets:", error);
      throw error;
    }
  },

  async exportServiceReportCSV(params) {
    try {
      const response = await api.get("/reports/services/export", {
        params,
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `service_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error("Erro ao exportar relatório de serviços:", error);
      throw error;
    }
  },

  async exportAgentPerformanceCSV() {
    try {
      const response = await api.get("/reports/agent-performance/export", {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `agent_performance_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error("Erro ao exportar performance de agentes:", error);
      throw error;
    }
  },

  // ==================== ADVANCED ANALYTICS ====================

  async getCustomerSatisfactionReport(startDate, endDate) {
    try {
      const response = await api.get("/reports/customer-satisfaction", {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar satisfação do cliente:", error);
      return {
        average_rating: 4.6,
        total_responses: 124,
        distribution: [
          { rating: 5, count: 78, percentage: 62.9 },
          { rating: 4, count: 32, percentage: 25.8 },
          { rating: 3, count: 10, percentage: 8.1 },
          { rating: 2, count: 3, percentage: 2.4 },
          { rating: 1, count: 1, percentage: 0.8 },
        ],
        by_department: [
          { department: "Suporte Técnico", avg_rating: 4.7, responses: 45 },
          { department: "Financeiro", avg_rating: 4.3, responses: 28 },
          { department: "RH", avg_rating: 4.5, responses: 32 },
        ],
        by_service: [
          { service: "Request Support", avg_rating: 4.5, responses: 38 },
          { service: "Register Incident", avg_rating: 4.2, responses: 22 },
          { service: "General Inquiry", avg_rating: 4.9, responses: 25 },
        ],
      };
    }
  },

  async getTimeToResolutionHeatmap(startDate, endDate) {
    try {
      const response = await api.get("/reports/heatmap-resolution", {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar heatmap de resolução:", error);
      // Dados mock para heatmap (hora do dia x dia da semana)
      return {
        data: [
          { hour: 8, mon: 4.2, tue: 3.8, wed: 4.0, thu: 3.5, fri: 4.5 },
          { hour: 9, mon: 3.5, tue: 3.2, wed: 3.0, thu: 3.8, fri: 4.0 },
          { hour: 10, mon: 2.8, tue: 2.5, wed: 2.8, thu: 3.0, fri: 3.5 },
          { hour: 11, mon: 2.5, tue: 2.2, wed: 2.5, thu: 2.8, fri: 3.0 },
          { hour: 12, mon: 3.0, tue: 2.8, wed: 3.0, thu: 3.2, fri: 3.5 },
          { hour: 13, mon: 3.5, tue: 3.2, wed: 3.5, thu: 3.8, fri: 4.0 },
          { hour: 14, mon: 2.8, tue: 2.5, wed: 2.8, thu: 3.0, fri: 3.2 },
          { hour: 15, mon: 2.5, tue: 2.2, wed: 2.5, thu: 2.8, fri: 3.0 },
          { hour: 16, mon: 3.0, tue: 2.8, wed: 3.0, thu: 3.2, fri: 3.5 },
          { hour: 17, mon: 3.8, tue: 3.5, wed: 3.8, thu: 4.0, fri: 4.5 },
        ],
        max_hours: 6,
        min_hours: 2,
      };
    }
  },

  async getTicketVolumeForecast(days = 30) {
    try {
      const response = await api.get("/reports/forecast", {
        params: { days },
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar previsão de volume:", error);
      return {
        expected_tickets: 156,
        confidence_interval: { lower: 140, upper: 172 },
        peak_days: ["Segunda-feira", "Terça-feira"],
        by_priority: [
          { priority: "urgent", expected: 12 },
          { priority: "high", expected: 25 },
          { priority: "medium", expected: 68 },
          { priority: "low", expected: 51 },
        ],
      };
    }
  },

  // ==================== HELPER METHODS ====================

  // Format date for API requests
  formatDate(date) {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().split("T")[0];
  },

  // Get date range for reports
  getDateRange(range) {
    const end = new Date();
    const start = new Date();

    switch (range) {
      case "today":
        start.setHours(0, 0, 0, 0);
        break;
      case "yesterday":
        start.setDate(start.getDate() - 1);
        end.setDate(end.getDate() - 1);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case "week":
        start.setDate(start.getDate() - 7);
        break;
      case "month":
        start.setMonth(start.getMonth() - 1);
        break;
      case "quarter":
        start.setMonth(start.getMonth() - 3);
        break;
      case "year":
        start.setFullYear(start.getFullYear() - 1);
        break;
      default:
        start.setDate(start.getDate() - 30);
    }

    return {
      startDate: this.formatDate(start),
      endDate: this.formatDate(end),
    };
  },

  // Get color by priority
  getPriorityColor(priority) {
    const colors = {
      low: "#10b981",
      medium: "#eab308",
      high: "#f97316",
      urgent: "#dc2626",
    };
    return colors[priority] || "#64748b";
  },

  // Get status color
  getStatusColor(status) {
    const colors = {
      open: "#f59e0b",
      in_progress: "#3b82f6",
      resolved: "#10b981",
      closed: "#64748b",
      waiting_customer: "#8b5cf6",
    };
    return colors[status] || "#64748b";
  },
};

export default reportService;
