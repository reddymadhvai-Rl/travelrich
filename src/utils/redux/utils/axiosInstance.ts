import axios from "axios";
import BASE_URL from "../config/config";
import { getAdminToken, clearSession } from "./tokenStorage";

/* Axios instance for authenticated calls (adds  Authorization: Bearer <accessToken>).
   Auth endpoints (all under BASE_URL = .../api/v1):
     POST /auth/login | /auth/forgot-password | /auth/verify-reset-otp | /auth/reset-password | /auth/change-password */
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
