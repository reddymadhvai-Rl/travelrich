import api from "./api.js";
import { fuelTypeStore, categoryStore } from "./masterStore.js";

/* Every list endpoint is  POST /admin/<path>/list  with this body (big page = whole list, tables paginate on the client). */
export const LIST_BODY = { page: 1, limit: 1000, search: "", pagination: true, status: "" };

/* API row -> table row: status boolean -> "Active" / "Inactive" */
export const asRow = (r) => ({ ...r, status: r.status === false || r.status === "Inactive" ? "Inactive" : "Active" });

/* "https://host/uploads/x.pdf" -> [{ name: "x.pdf", url }]  (what the file picker / table expect) */
export const fileList = (url) => {
  if (!url) return [];
  const s = String(url);
  let name = s.split(/[?#]/)[0].split("/").pop(); /* drop signed-url query (?exp=…&sig=…) from the file name */
  try { name = decodeURIComponent(name); } catch { /* keep raw */ }
  return [{ name, url: s }];
};

/* drop empty optional values (the API rejects e.g. email: "") – false / 0 are kept */
export const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v !== undefined && v !== null && !(typeof v === "number" && Number.isNaN(v))));

/* body -> multipart/form-data. Arrays are file lists: only newly picked files (item.file) are uploaded. */
export function toFormData(body) {
  const fd = new FormData();
  Object.entries(clean(body)).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach((f) => f?.file && fd.append(k, f.file));
    else fd.append(k, String(v));
  });
  return fd;
}

/* Nest validation errors arrive as an array of strings – show them all */
export const apiError = (err, fallback) => {
  const m = err?.response?.data?.message;
  return Array.isArray(m) ? m.join(", ") : typeof m === "string" && m ? m : fallback;
};

/* Fuel types / vehicle categories feed dropdowns on other forms, so load them once after login. */
export async function loadMasters() {
  await Promise.allSettled([["fuelTypes", fuelTypeStore], ["vehicleCategory", categoryStore]].map(async ([path, store]) => {
    const { data } = await api.post(`/admin/${path}/list`, LIST_BODY);
    store.set((data.data || []).map(asRow));
  }));
}
