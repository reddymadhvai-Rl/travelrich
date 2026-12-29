import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

export interface ListParams {
  page?: number;
  status?: string | number;
  search?: string;
}

/* Driver API calls – URLs come from ENDPOINTS.drivers (utils/constants.js); the Bearer token is added by `api`. */
export const driverApi = {
  create: (body: Record<string, unknown>) => api.post(ENDPOINTS.drivers.create, body),
  list: (params?: ListParams) => api.post(ENDPOINTS.drivers.list, params),
  getById: (id: number | string) => api.get(ENDPOINTS.drivers.getById(id)),
  update: (id: number | string, body: Record<string, unknown>) => api.put(ENDPOINTS.drivers.update(id), body),
  remove: (id: number | string) => api.delete(ENDPOINTS.drivers.remove(id)),
};
