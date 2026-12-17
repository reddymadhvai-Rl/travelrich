import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

export interface ListParams {
  page?: number;
  status?: string | number;
  search?: string;
}

/* Vehicle API calls – URLs come from ENDPOINTS.vehicles (config/config.ts); the Bearer token is added by `api`.
     POST   create        { vehicleNumber, vehicleMakeId, vehicleModelId, vehicleTypeId, seatingCapacity,
                            manufactureMonthYear, registrationDate, chassisNumber, engineNumber } -> { message }
     PUT    update/:id    same body -> { message }
     POST   list          { page, limit, pagination, search, vehicleMakeId, vehicleModelId, vehicleTypeId, status } -> { data, total, page, limit, totalPages }
     GET    getById/:id   -> one vehicle */
export const vehicleApi = {
  create: (body: Record<string, unknown>) => api.post(ENDPOINTS.vehicles.create, body),
  list: (params?: ListParams) => api.post(ENDPOINTS.vehicles.list, params),
  /* every vehicle (loops through the server pages) – the screens search / filter / page on the client */
  listAll: async () => {
    const out: any[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const { data } = await api.post(ENDPOINTS.vehicles.list, {
        page, limit: 100, pagination: true, search: "", vehicleMakeId: "", vehicleModelId: "", vehicleTypeId: "", status: "",
      });
      out.push(...(data.data || []));
      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);
    return out;
  },
  getById: (id: number | string) => api.get(ENDPOINTS.vehicles.getById(id)),
  update: (id: number | string, body: Record<string, unknown>) => api.put(ENDPOINTS.vehicles.update(id), body),
  remove: (id: number | string) => api.delete(ENDPOINTS.vehicles.remove(id)),
};
