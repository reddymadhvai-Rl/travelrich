import axios from "axios";
import BASE_URL from "./config/config";
import { getAdminToken, clearSession } from "./auth.js";

/* Use this instance for every authenticated call: api.get("/vehicles") */
const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.startsWith("/login")) {
      clearSession();
      window.location.replace("/login");
    }
    return Promise.reject(err);
  }
);

export default api;
