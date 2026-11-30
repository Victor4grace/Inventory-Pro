
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

api.interceptors.request.use(function (config) {
  const saved = sessionStorage.getItem("inventorypro-session");

  if (saved) {
    try {
      const session = JSON.parse(saved);

      if (session.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    } catch {
      sessionStorage.removeItem("inventorypro-session");
    }
  }

  return config;
});

export default api;
