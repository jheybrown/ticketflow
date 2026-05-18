import api from "./api";

const authService = {
  async login(email, password) {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  },

  async loginSSO(username, password) {
    const response = await api.post("/auth/sso", {
      ad_username: username,
      ad_password: password,
    });
    return response.data;
  },

  async register(userData) {
    const response = await api.post("/users", userData);
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get("/auth/me");
    return response.data;
  },

  async changePassword(oldPassword, newPassword) {
    const response = await api.post("/auth/change-password", {
      oldPassword,
      newPassword,
    });
    return response.data;
  },
};

export default authService;
