import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

/* Leaves API
     POST list              { page, limit, pagination, status, search, empId, leaveStatus } -> { data, total, page, limit, totalPages }
     GET  getById/:id       -> one leave
     POST updateStatus/:id  { status: 1 | 2, rejectedReason? } -> { message }      status: 0 Pending, 1 Accepted, 2 Rejected */

export const LEAVE_STATUS = ["Pending", "Accepted", "Rejected"];
const ep = ENDPOINTS.leaves;

/* "20-12-2026" -> Date */
const toDate = (s) => {
  const [d, m, y] = String(s || "").split("-").map(Number);
  return d && m && y ? new Date(y, m - 1, d) : null;
};
const daysBetween = (from, to) => {
  const a = toDate(from), b = toDate(to);
  return a && b ? Math.round((b.getTime() - a.getTime()) / 86400000) + 1 : "";
};

/* API row -> row shown on the screen */
export const leaveToUi = (r) => ({
  id: r.id,
  empId: r.empId,
  name: r.employee?.name || "",
  mobile: r.employee?.mobile || "",
  leaveType: r.leaveType?.leaveType || "",
  leaveFromDate: r.leaveFromDate || "",
  leaveToDate: r.leaveToDate || "",
  days: daysBetween(r.leaveFromDate, r.leaveToDate),
  subject: r.subject || "",
  description: r.description || "",
  leaveStatus: Number(r.status),                       // 0 / 1 / 2
  status: LEAVE_STATUS[Number(r.status)] || "Pending", // Pending / Accepted / Rejected
  rejectedReason: r.rejectedReason || "",
  actionBy: r.acceptedRejectedByUser?.name || "",
  createdAt: r.createdAt || "",
});

const PAGE = 100;
export const leavesApi = {
  /* every record (loops through the server pages) – the screen filters / pages on the client */
  list: async () => {
    const out: any[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const { data } = await api.post(ep.list, { page, limit: PAGE, pagination: true, status: "", search: "", empId: "", leaveStatus: "" });
      out.push(...(data.data || []));
      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);
    return out.map(leaveToUi);
  },
  getById: async (id) => leaveToUi((await api.get(ep.getById(id))).data),
  accept: async (id) => (await api.post(ep.updateStatus(id), { status: 1 })).data,
  reject: async (id, rejectedReason) => (await api.post(ep.updateStatus(id), { status: 2, rejectedReason })).data,
};
