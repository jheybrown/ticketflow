// services/serviceService.js
import api from "./api";

const serviceService = {
  // ==================== SERVICE TYPES ====================

  // Get all service types (public)
  async getServiceTypes() {
    try {
      const response = await api.get("/services/types");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar tipos de serviço:", error);
      return [];
    }
  },

  // Get services available for a department (public)
  async getDepartmentServices(departmentId) {
    try {
      const response = await api.get(`/departments/${departmentId}/services`);
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar serviços do departamento:", error);
      return [];
    }
  },

  // Get service details with subcategories
  async getServiceDetails(serviceId) {
    try {
      const response = await api.get(`/services/${serviceId}`);
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar detalhes do serviço:", error);
      return null;
    }
  },

  // ==================== ADMIN: SERVICE TYPES CRUD ====================

  // Create new service type
  async createServiceType(data) {
    const response = await api.post("/admin/services/types", data);
    return response.data;
  },

  // Update service type
  async updateServiceType(id, data) {
    const response = await api.put(`/admin/services/types/${id}`, data);
    return response.data;
  },

  // Delete service type
  async deleteServiceType(id) {
    const response = await api.delete(`/admin/services/types/${id}`);
    return response.data;
  },

  // ==================== ADMIN: DEPARTMENT SERVICE MAPPING ====================

  // Assign service to department
  async assignServiceToDepartment(departmentId, serviceData) {
    const response = await api.post(
      `/admin/departments/${departmentId}/services`,
      serviceData,
    );
    return response.data;
  },

  // Remove service from department
  async removeServiceFromDepartment(departmentId, serviceTypeId) {
    const response = await api.delete(
      `/admin/departments/${departmentId}/services/${serviceTypeId}`,
    );
    return response.data;
  },

  // Update department service configuration
  async updateDepartmentServiceConfig(departmentId, serviceTypeId, config) {
    const response = await api.put(
      `/admin/departments/${departmentId}/services/${serviceTypeId}`,
      config,
    );
    return response.data;
  },

  // Get department services with full details
  async getDepartmentServicesWithDetails(departmentId) {
    try {
      const response = await api.get(
        `/admin/departments/${departmentId}/services/details`,
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar serviços do departamento:", error);
      return [];
    }
  },

  // ==================== ADMIN: SUBCATEGORIES CRUD ====================

  // Create subcategory for department service
  async createSubcategory(departmentServiceId, data) {
    const response = await api.post(
      `/admin/department-services/${departmentServiceId}/subcategories`,
      data,
    );
    return response.data;
  },

  // Update subcategory
  async updateSubcategory(id, data) {
    const response = await api.put(`/admin/subcategories/${id}`, data);
    return response.data;
  },

  // Delete subcategory
  async deleteSubcategory(id) {
    const response = await api.delete(`/admin/subcategories/${id}`);
    return response.data;
  },

  // Get subcategories for a department service
  async getSubcategories(departmentServiceId) {
    try {
      const response = await api.get(
        `/department-services/${departmentServiceId}/subcategories`,
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar subcategorias:", error);
      return [];
    }
  },

  // ==================== HELPER METHODS ====================

  // Get service icon component name
  getServiceIcon(iconName) {
    const icons = {
      build: "BuildIcon",
      support_agent: "SupportAgentIcon",
      warning: "WarningIcon",
      add_circle: "AddCircleIcon",
      sync: "SyncIcon",
      help: "HelpIcon",
      settings: "SettingsIcon",
      bug_report: "BugReportIcon",
      feedback: "FeedbackIcon",
      shopping_cart: "ShoppingCartIcon",
    };
    return icons[iconName] || "BuildIcon";
  },

  // Get priority color
  getPriorityColor(priority) {
    const colors = {
      low: "#10b981",
      medium: "#eab308",
      high: "#f97316",
      urgent: "#dc2626",
    };
    return colors[priority] || "#64748b";
  },

  // Get priority label
  getPriorityLabel(priority) {
    const labels = {
      low: "Baixa",
      medium: "Média",
      high: "Alta",
      urgent: "Urgente",
    };
    return labels[priority] || priority;
  },
};

export default serviceService;
