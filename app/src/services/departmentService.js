// services/departmentService.js (Atualizado)
import api from "./api";

const departmentService = {
  async getDepartments() {
    try {
      const response = await api.get("/departments");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar departamentos:", error);
      return [];
    }
  },

  async createDepartment(departmentData) {
    const response = await api.post("/departments", departmentData);
    return response.data;
  },

  async updateDepartment(id, departmentData) {
    const response = await api.put(`/departments/${id}`, departmentData);
    return response.data;
  },

  async deleteDepartment(id) {
    const response = await api.delete(`/departments/${id}`);
    return response.data;
  },

  async getDepartmentUsers(departmentId) {
    const response = await api.get(`/departments/${departmentId}/users`);
    return response.data;
  },

  // ==================== SERVICE METHODS ====================

  // Get services available for a department
  async getDepartmentServices(departmentId) {
    try {
      const response = await api.get(`/departments/${departmentId}/services`);
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar serviços do departamento:", error);
      return [];
    }
  },

  // Get department details with services
  async getDepartmentWithServices(departmentId) {
    try {
      const [dept, services] = await Promise.all([
        api.get(`/departments/${departmentId}`),
        api.get(`/departments/${departmentId}/services`),
      ]);
      return {
        ...dept.data,
        services: services.data,
      };
    } catch (error) {
      console.error("Erro ao buscar departamento com serviços:", error);
      return null;
    }
  },

  // Get all departments with their services (for admin)
  async getAllDepartmentsWithServices() {
    try {
      const departments = await this.getDepartments();
      const departmentsWithServices = await Promise.all(
        departments.map(async (dept) => {
          const services = await this.getDepartmentServices(dept.id);
          return { ...dept, services };
        }),
      );
      return departmentsWithServices;
    } catch (error) {
      console.error("Erro ao buscar departamentos com serviços:", error);
      return [];
    }
  },
};

export default departmentService;
