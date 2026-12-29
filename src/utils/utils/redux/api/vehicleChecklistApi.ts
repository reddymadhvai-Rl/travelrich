import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

const ep = ENDPOINTS.vehicleChecklists;

export const vehicleChecklistApi = {
  options: async () => (await api.get(ep.options)).data.data,
  /* all pages; the screen filters on the client */
  list: async () => {
    const out: any[] = [];
    let page = 1, totalPages = 1;
    do {
      const { data } = await api.post(ep.list, { search: "", roleType: "", status: "", page, limit: 100, pagination: true });
      out.push(...(data.data || []));
      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);
    return out;
  },
  getById: async (id) => (await api.get(ep.getById(id))).data.data,
  create: async (body) => (await api.post(ep.create, body)).data,
  update: async (id, body) => (await api.put(ep.update(id), body)).data,
  remove: async (id) => (await api.delete(ep.remove(id))).data,
  history: async (body) => (await api.post(ep.history, body)).data,
  historyDetail: async (empId, date) => (await api.post(ep.historyDetail, { empId, date })).data.data,
};

/* API record (getById) -> create / update body */
export const toChecklistBody = (r) => ({
  title: r.title.trim(),
  roleType: Number(r.roleType),
  frequency: Number(r.frequency),
  checklistTime: Number(r.checklistTime),
  responseCount: r.responseTypeIds.length,
  responseTypeIds: r.responseTypeIds.map(Number),
  remarks: (r.remarks || "").trim(),
  status: Number(r.status),
  items: r.items.map((i) => ({ ...(i.id ? { id: i.id } : {}), title: i.title.trim() })),
});
