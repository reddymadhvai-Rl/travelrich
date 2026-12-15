import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

/* Master Data API calls (URLs: ENDPOINTS in services/config.js, Bearer token added by `api`)
     POST   create          body -> { message }
     PUT    update/:id      body -> { message }
     POST   list            { page, limit, search, pagination, status } -> { data, total, page, limit, totalPages }
     DELETE delete/:id      -> { message }
     GET    getById/:id     -> record
   The UI uses "Active" / "Inactive"; the API uses status: true / false – converted here. */

export const apiError = (err, fallback = "Something went wrong. Please try again.") => {
  const m = err?.response?.data?.message;
  return Array.isArray(m) ? m.join(", ") : m || fallback;
};

const baseUi = (row) => ({ ...row, status: row.status === false || row.status === "false" ? "Inactive" : "Active" });

/* module: URL segment, keys: the data fields sent to the API besides status */
export function createMasterApi(module, keys, opts: any = {}) {
  const ep = ENDPOINTS[module]; // URLs come from services/config.js
  /* opts.toUi(row) / opts.toApi(form) let a module reshape its data (e.g. Site Location branch + numbers) */
  const toUi = (row) => (opts.toUi ? opts.toUi(baseUi(row)) : baseUi(row));
  const toApi = (form) => ({
    ...(opts.toApi ? opts.toApi(form) : Object.fromEntries(keys.map((k) => [k, typeof form[k] === "string" ? form[k].trim() : form[k] ?? ""]))),
    status: form.status !== "Inactive",
  });
  const PAGE = 100;
  return {
    /* one page, as the server returns it */
    page: async (params: any = {}) => {
      const { data } = await api.post(ep.list, { page: 1, limit: PAGE, search: "", pagination: true, status: "", ...(opts.listParams || {}), ...params });
      return { ...data, data: (data.data || []).map(toUi) };
    },
    /* every record (loops through the server pages) – the screens filter / page on the client */
    list: async () => {
      const out = [];
      let page = 1;
      let totalPages = 1;
      do {
        const { data } = await api.post(ep.list, { page, limit: PAGE, search: "", pagination: true, status: "", ...(opts.listParams || {}) });
        out.push(...(data.data || []));
        totalPages = data.totalPages || 1;
        page += 1;
      } while (page <= totalPages);
      return out.map(toUi);
    },
    getById: async (id) => toUi((await api.get(ep.getById(id))).data),
    create: async (form) => (await api.post(ep.create, toApi(form))).data,
    update: async (id, form) => (await api.put(ep.update(id), toApi(form))).data,
    remove: async (id) => (await api.delete(ep.remove(id))).data,
  };
}

export const fuelTypesApi = createMasterApi("fuelTypes", ["name", "description"]);
export const vehicleCategoryApi = createMasterApi("vehicleCategory", ["name", "description"]);
export const expenseHeadsApi = createMasterApi("expenseHeads", ["title", "narration"]);
export const leaveTypesApi = createMasterApi("leaveTypes", ["leaveType"]);
export const supportTitlesApi = createMasterApi("supportTitles", ["title"]);
export const vehicleMakeApi = createMasterApi("vehicleMake", ["title"]);
