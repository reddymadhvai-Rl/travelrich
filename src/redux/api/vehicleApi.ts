import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

export interface ListParams {
  page?: number;
  status?: string | number;
  search?: string;
}

/* Vehicle API calls – URLs come from ENDPOINTS.vehicles (config/config.ts); the Bearer token is added by `api`.
     POST   create        { vehicleNumber, vehicleMakeId, vehicleModelId, vehicleTypeId, seatingCapacityId,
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
  /* create returns no id, so look the new vehicle up by its number. Several list requests are tried, because
     the server may treat `status` / `search` differently. Returns undefined when none of them finds it. */
  findIdByNumber: async (vehicleNumber: string) => {
    const plain = (x: any) => String(x ?? "").replace(/[\s-]/g, "").toLowerCase();
    const tries = [{ search: vehicleNumber, status: true }, { search: vehicleNumber, status: "" }, { search: "", status: true }];
    for (const t of tries) {
      try {
        let page = 1;
        let totalPages = 1;
        do {
          const { data } = await api.post(ENDPOINTS.vehicles.list, {
            page, limit: "", pagination: true, vehicleMakeId: "", vehicleModelId: "", vehicleTypeId: "", ...t,
          });
          const row = (data.data || []).find((r: any) => plain(r.vehicleNumber) === plain(vehicleNumber));
          if (row) return row.id;
          totalPages = data.totalPages || 1;
          page += 1;
        } while (page <= totalPages);
      } catch { /* try the next one */ }
    }
    return undefined;
  },
  getById: (id: number | string) => api.get(ENDPOINTS.vehicles.getById(id)),
  update: (id: number | string, body: Record<string, unknown>) => api.put(ENDPOINTS.vehicles.update(id), body),
  remove: (id: number | string) => api.delete(ENDPOINTS.vehicles.remove(id)),
};
