import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

export interface ListParams {
  page?: number;
  status?: string | number;
  search?: string;
}

/* Company API calls – URLs come from ENDPOINTS.companies (utils/constants.js); the Bearer token is added by `api`. */
export const companyApi = {
  create: (body: Record<string, unknown>) => api.post(ENDPOINTS.companies.create, body),
  list: (params?: ListParams) => api.post(ENDPOINTS.companies.list, params),
  getById: (id: number | string) => api.get(ENDPOINTS.companies.getById(id)),
  update: (id: number | string, body: Record<string, unknown>) => api.put(ENDPOINTS.companies.update(id), body),
  remove: (id: number | string) => api.delete(ENDPOINTS.companies.remove(id)),
};
