import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

export interface ListParams {
  page?: number;
  status?: string | number;
  search?: string;
}

/* Vehicle API calls – URLs come from ENDPOINTS.vehicles (utils/constants.js); the Bearer token is added by `api`. */
export const vehicleApi = {
  create: (body: Record<string, unknown>) => api.post(ENDPOINTS.vehicles.create, body),
  list: (params?: ListParams) => api.post(ENDPOINTS.vehicles.list, params),
  getById: (id: number | string) => api.get(ENDPOINTS.vehicles.getById(id)),
  update: (id: number | string, body: Record<string, unknown>) => api.put(ENDPOINTS.vehicles.update(id), body),
  remove: (id: number | string) => api.delete(ENDPOINTS.vehicles.remove(id)),
};
