import api from "../../utils/axiosInstance";
import { ENDPOINTS, FILE_BASE_URL } from "../../config/config";
import { createMasterApi } from "./masterApi";

/* Challan Types
     POST create | PUT update/:id | POST list | GET getById/:id | DELETE delete/:id      body: { title, status } */
export const challanTypesApi = createMasterApi("challanTypes", ["title"]);

/* Challans
     POST   create / PUT update/:id   multipart: challanNumber, challanDate (yyyy-mm-dd), vehicleId, driverId,
                                      challanTypeId, challanLocation, fineAmount, paymentStatus, challanDocument (file)
     POST   list   { page, limit, pagination, search, status, vehicleId, driverId, challanTypeId, paymentStatus, fromDate, toDate }
     GET    getById/:id    |    DELETE delete/:id */

/* paymentStatus number = position + 1. The API sample only shows 1 = "Pending": confirm 2 and 3 with the backend. */
export const CHALLAN_PAY_STATUS = ["Pending", "Paid"];
const ep = ENDPOINTS.challans;

const fileUrl = (p: string) => (/^https?:\/\//i.test(p) ? p : `${FILE_BASE_URL}/${p.replace(/^\/+/, "")}`);
/* saved document: no `file` property, so it is not uploaded again */
const savedFile = (p: any) => (typeof p === "string" && p
  ? [{ name: p.split("?")[0].split("/").pop()!.replace(/-\d{10,}-[0-9a-f-]{36}(?=\.)/i, ""), url: fileUrl(p) }]
  : []);

/* API row -> row shown on the screen */
export const challanToUi = (r: any) => ({
  id: r.id,
  challanNumber: r.challanNumber || "",
  challanDate: String(r.challanDate || "").slice(0, 10),
  vehicleId: r.vehicleId,
  vehicle: r.vehicleNumber || "",
  driverId: r.driverId,
  driver: r.driverName || "",
  driverEmployeeId: r.driverEmployeeId || "",
  driverNo: String(r.driverEmployeeId || r.driverId || ""), // "Driver ID No": employee ID, or driverId when it is empty
  challanTypeId: r.challanTypeId,
  challanType: r.challanTypeTitle || "",
  challanLocation: r.challanLocation || "",
  fineAmount: Number(r.fineAmount) || 0,
  paymentStatus: r.paymentStatusName || CHALLAN_PAY_STATUS[Number(r.paymentStatus) - 1] || "Pending",
  challanDocument: savedFile(r.challanDocument),
});

/* form (ids already resolved by the slice) -> multipart body */
const toBody = (f: any) => {
  const fd = new FormData();
  ["challanNumber", "challanDate", "vehicleId", "driverId", "challanTypeId", "challanLocation", "fineAmount"]
    .forEach((k) => fd.append(k, String(f[k] ?? "").trim()));
  fd.append("paymentStatus", String(CHALLAN_PAY_STATUS.indexOf(f.paymentStatus) + 1 || 1));
  (f.challanDocument || []).forEach((x: any) => { if (x.file) fd.append("challanDocument", x.file); });
  return fd;
};
const multipart = { headers: { "Content-Type": "multipart/form-data" } };

export const challansApi = {
  /* every record (loops through the server pages) – the screen filters / pages on the client */
  list: async () => {
    const out: any[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const { data } = await api.post(ep.list, {
        page, limit: 100, pagination: true, search: "", status: "",
        vehicleId: "", driverId: "", challanTypeId: "", paymentStatus: "", fromDate: "", toDate: "",
      });
      out.push(...(data.data || []));
      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);
    return out.map(challanToUi);
  },
  getById: async (id) => challanToUi((await api.get(ep.getById(id))).data),
  create: async (form) => (await api.post(ep.create, toBody(form), multipart)).data,
  update: async (id, form) => (await api.put(ep.update(id), toBody(form), multipart)).data,
  remove: async (id) => (await api.delete(ep.remove(id))).data,
};
