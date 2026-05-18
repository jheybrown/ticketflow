import api from "./api";

const userService = {
  async getUsers() {
    try {
      const response = await api.get("/users");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
      return [];
    }
  },

  async createUser(userData) {
    const response = await api.post("/users", userData);
    return response.data;
  },

  async updateUser(id, userData) {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  async deleteUser(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  async getAvailableAgents(departmentId) {
    try {
      const response = await api.get(
        `/admin/departments/${departmentId}/available-agents`,
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar agentes disponíveis:", error);
      return [];
    }
  },

  async assignToDepartment(userId, departmentId, isSupervisor = false) {
    const response = await api.post("/departments/assign", {
      user_id: userId,
      department_id: departmentId,
      is_supervisor: isSupervisor,
    });
    return response.data;
  },
};

export default userService;
