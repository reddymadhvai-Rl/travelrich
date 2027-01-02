import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

/* Master Data API calls (URLs: ENDPOINTS in services/config.js, Bearer token added by `api`)
     POST   create          body -> { message }
     PUT    update/:id      body -> { message }
     POST   list            { page, limit, search, pagination, status } -> { data, total, page, limit, totalPages }
     DELETE delete/:id      -> { message }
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
  /* opts.rawStatus: the module's `status` is not active / inactive (Trips: 1-4) – leave it alone and do not send it on create / update */
  const toUi = (row) => { const b = opts.rawStatus ? row : baseUi(row); return opts.toUi ? opts.toUi(b) : b; };
  const toApi = (form) => ({
    ...(opts.toApi ? opts.toApi(form) : Object.fromEntries(keys.map((k) => [k, typeof form[k] === "string" ? form[k].trim() : form[k] ?? ""]))),
    ...(opts.rawStatus ? {} : { status: form.status !== "Inactive" }),
  });
  const PAGE = 100;
  return {
    /* every record (loops through the server pages) – the screens filter / page on the client */
    list: async () => {
      if (opts.before) await opts.before();
      const out = [];
      let page = 1;
      let more = false;
      do {
        const body: any = { page, limit: PAGE, search: "", pagination: true, status: "", ...(opts.listParams || {}) };
        (opts.omitKeys || []).forEach((k) => delete body[k]); // keys this list API does not accept (Trips: search)
        const { data } = await api.post(ep.list, body);
        /* [..] | { data: [..] } | { data: { data: [..] } } */
        const meta: any = Array.isArray(data?.data) || Array.isArray(data) ? data : data?.data || {};
        const rows: any[] = Array.isArray(meta) ? meta : meta.data || meta.items || [];
        out.push(...rows);
        more = meta.totalPages ? page < meta.totalPages : rows.length > 0 && out.length < (meta.total || 0);
        page += 1;
      } while (more);
      return [...new Map(out.map((r, i) => [r.id ?? `row-${i}`, r])).values()].map(toUi);
    },
    /* only for modules whose ENDPOINTS entry has getById */
    getById: async (id) => { const { data } = await api.get(ep.getById(id)); return toUi(data?.data || data); },
    create: async (form) => (await api.post(ep.create, toApi(form))).data,
    update: async (id, form, extra: any = {}) => (await api.put(ep.update(id), { ...toApi(form), ...extra })).data,
    remove: async (id) => (await api.delete(ep.remove(id))).data,
  };
}

export const statesApi = createMasterApi("states", ["name"], { listParams: { pagination: false } });
export const fuelTypesApi = createMasterApi("fuelTypes", ["name", "description"]);
export const vehicleCategoryApi = createMasterApi("vehicleCategory", ["name", "description"]);
/* Expense Head: the form shows category / sub category NAMES, the API wants expenseCategoryId / expenseSubCategoryId
   (the slice resolves the ids before calling update / create) and calls the remarks field "narration". */
const nameOf = (v, key) => (v && typeof v === "object" ? v[key] ?? v.name ?? v.title ?? "" : v ?? "");
export const expenseHeadsApi = createMasterApi("expenseHeads", [], {
  toUi: (r) => ({
    ...r,
    expenseCategory: nameOf(r.expenseCategory, "expenseCategory") || r.expenseCategoryName || "",
    expenseSubCategory: nameOf(r.expenseSubCategory, "expenseSubCategory") || r.expenseSubCategoryName || "",
    narration: r.narration ?? "",
  }),
  toApi: (f) => ({
    expenseCategoryId: Number(f.expenseCategoryId),
    expenseSubCategoryId: Number(f.expenseSubCategoryId),
    title: String(f.title ?? "").trim(),
    narration: String(f.narration ?? "").trim(),
  }),
});
export const maritalStatusesApi = createMasterApi("maritalStatuses", ["maritalStatus"]);
/* Blood Groups are view only – only the list call is exposed */
export const bloodGroupsApi = { list: createMasterApi("bloodGroups", ["bloodGroup"]).list };
export const companyTypesApi = createMasterApi("companyTypes", ["name", "description"]);
export const licenseTypesApi = createMasterApi("licenseTypes", ["name", "description"]);
export const salaryTypesApi = createMasterApi("salaryTypes", ["name", "description"]);
export const leaveTypesApi = createMasterApi("leaveTypes", ["leaveType"]);
export const supportTitlesApi = createMasterApi("supportTitles", ["title"]);
export const responseTypesApi = createMasterApi("responseTypes", ["title"]);
export const vehicleMakeApi = createMasterApi("vehicleMake", ["title"]);
/* Expense Sub Category: the form shows the category NAME, the API wants expenseCategoryId (resolved in the slice). */
export const expenseSubCategoriesApi = createMasterApi("expenseSubCategories", [], {
  toUi: (r) => ({
    ...r,
    expenseCategory: nameOf(r.expenseCategory, "expenseCategory") || r.expenseCategoryName || "",
  }),
  toApi: (f) => ({
    expenseCategoryId: Number(f.expenseCategoryId),
    expenseSubCategory: String(f.expenseSubCategory ?? "").trim(),
  }),
});
/* Vehicle Model: the form shows the Make NAME, the API wants vehicleMakeId (resolved in the slice) and sends { vehicleMakeId, name, status }. */
export const vehicleModelsApi = createMasterApi("vehicleModels", [], {
  toUi: (r) => ({ ...r, vehicleMake: r.vehicleMakeTitle || nameOf(r.vehicleMake, "title") || "" }),
  toApi: (f) => ({
    vehicleMakeId: Number(f.vehicleMakeId),
    name: String(f.name ?? "").trim(),
  }),
});
export const expenseCategoriesApi = createMasterApi("expenseCategories", ["expenseCategory"]);
export const packageTypesApi = createMasterApi("packageTypes", ["name"]);
/* Booking Status: only the list call exists */
export const bookingStatusApi = { list: createMasterApi("bookingStatus", ["name"]).list };
/* list body is { page, limit, pagination, search } – no status */
export const seatingCapacityApi = createMasterApi("seatingCapacity", ["name"], { omitKeys: ["status"] });
export const taxApi = createMasterApi("tax", ["name", "description"], { omitKeys: ["status"] });
