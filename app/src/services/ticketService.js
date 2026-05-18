import api from "./api";

const ticketService = {
  async getTickets(params) {
    const response = await api.get("/tickets", { params });
    return response.data;
  },

  async getTicketById(id) {
    const response = await api.get(`/tickets/${id}`);
    return response.data;
  },

  async createTicket(ticketData) {
    const response = await api.post("/tickets", ticketData);
    return response.data;
  },

  async updateTicketStatus(id, status) {
    const response = await api.put(`/tickets/${id}/status`, { status });
    return response.data;
  },

  async assignTicket(id, agentId) {
    const response = await api.put(`/tickets/${id}/assign`, {
      agent_id: agentId,
    });
    return response.data;
  },

  async addComment(
    ticketId,
    comment,
    isPrivate = false,
    isInternalNote = false,
  ) {
    const response = await api.post(`/tickets/${ticketId}/comments`, {
      comment,
      is_private: isPrivate,
      is_internal_note: isInternalNote,
    });
    return response.data;
  },

  async updateTicketPriority(id, priority) {
    const response = await api.put(`/tickets/${id}/priority`, { priority });
    return response.data;
  },

  // Atribuir ticket para um agente
  async assignTicket(id, agentId) {
    const response = await api.put(`/tickets/${id}/assign`, {
      agent_id: agentId,
    });
    return response.data;
  },

  async uploadAttachment(ticketId, file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post(
      `/tickets/${ticketId}/attachments`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  },

  async deleteTicket(id) {
    const response = await api.delete(`/tickets/${id}`);
    return response.data;
  },
};

export default ticketService;
