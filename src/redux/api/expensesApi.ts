import api from "../../utils/axiosInstance";
import { ENDPOINTS, FILE_BASE_URL } from "../../config/config";

/* Expenses API (URLs: ENDPOINTS.expenses)
     POST   expenses_list      { fromDate, toDate, search, employeeId, status, page, limit, pagination } -> { data, total, page, limit, totalPages }
     GET    getById/:id        -> one expense (this one also has the receipts)
     POST   create             multipart: expenseCategoryId, expenseSubCategoryId, expenseHeadId, paidDate (dd-mm-yyyy), paidAmount, description, spendBy, receipts[]
     PUT    update/:id         same fields
     DELETE delete/:id
     PUT    updateStatus/:id   { status: 2 Approve | 3 Reject, remarks }              status: 1 Pending, 2 Approved, 3 Rejected */

export const EXPENSE_STATUS = ["Pending", "Approved", "Rejected"]; // index = API status - 1
const ep = ENDPOINTS.expenses;

const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const iso = (s) => { const [d, m, y] = String(s || "").split("-"); return d && m && y ? `${y}-${m}-${d}` : ""; };           // dd-mm-yyyy -> yyyy-mm-dd
const ddmmyyyy = (s) => { const [y, m, d] = String(s || "").split("-"); return y && m && d ? `${d}-${m}-${y}` : ""; };      // yyyy-mm-dd -> dd-mm-yyyy

/* date range of the list (ISO) – the page changes it, the list call reads it. Default: this month. */
const now = new Date();
export const expenseRange = { from: isoDay(new Date(now.getFullYear(), now.getMonth(), 1)), to: isoDay(now) };

const nameOf = (v) => (v && typeof v === "object" ? v.name ?? "" : "");
const fileUrl = (p) => (/^https?:\/\//i.test(p) ? p : `${FILE_BASE_URL}/${String(p || "").replace(/^\/+/, "")}`);

/* API row -> row shown on the screen */
export const expenseToUi = (r) => ({
  id: r.id,
  title: r.expenseHead?.title || "",
  expenseCategory: r.expenseCategory?.expenseCategory || "",
  expenseSubCategory: r.expenseSubCategory?.expenseSubCategory || "",
  expenseHead: r.expenseHead?.title || "",
  expenseCategoryId: r.expenseCategoryId,
  expenseSubCategoryId: r.expenseSubCategoryId,
  expenseHeadId: r.expenseHeadId,
  employee: r.employee?.name || "",
  spendBy: r.employee?.name || "",                 // "Spent By" dropdown value (name) – the slice turns it back into the employee id
  paidDate: iso(r.paidDate),                       // ISO so the date picker can show it
  paidAmount: Number(r.paidAmount) || 0,
  description: r.description || "",
  expenseStatus: Number(r.status),                 // 1 / 2 / 3
  status: EXPENSE_STATUS[Number(r.status) - 1] || "Pending",
  remarks: r.remarks || "",
  actionBy: nameOf(r.actionBy),
  actionAt: r.actionAt || "",
  createdBy: nameOf(r.createdBy),
  createdAt: r.createdAt || "",
  ...(r.receipts
    ? { receipts: r.receipts.map((x, i) => ({ id: x.id, name: `Receipt ${i + 1}.${String(x.filePath).split(".").pop()}`, url: fileUrl(x.filePath) })) }
    : {}),
});

/* form (ids already resolved by the slice) -> multipart body */
const toBody = (f) => {
  const fd = new FormData();
  fd.append("expenseCategoryId", String(f.expenseCategoryId));
  fd.append("expenseSubCategoryId", String(f.expenseSubCategoryId));
  fd.append("expenseHeadId", String(f.expenseHeadId));
  fd.append("paidDate", ddmmyyyy(f.paidDate));
  fd.append("paidAmount", String(f.paidAmount));
  fd.append("description", String(f.description ?? "").trim());
  fd.append("spendBy", f.spendBy ? String(f.spendBy) : ""); // employee id (resolved by the slice)
  (f.receipts || []).forEach((x) => { if (x.file) fd.append("receipts", x.file); }); // only new uploads
  return fd;
};
const multipart = { headers: { "Content-Type": "multipart/form-data" } };

const PAGE = 100;
export const expensesApi = {
  /* every record of the date range (loops through the server pages) – the screen filters / pages on the client */
  list: async () => {
    const out: any[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const { data } = await api.post(ep.list, {
        fromDate: ddmmyyyy(expenseRange.from), toDate: ddmmyyyy(expenseRange.to),
        search: "", employeeId: "", status: "", page, limit: PAGE, pagination: true,
      });
      out.push(...(data.data || []));
      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);
    return out.map(expenseToUi);
  },
  /* the server may wrap the record in { data }: unwrap it, and never lose the id (update / delete need it) */
  getById: async (id) => {
    const { data } = await api.get(ep.getById(id));
    const body = data?.data || data;
    return { ...expenseToUi(body), id: body.id ?? id };
  },
  create: async (form) => (await api.post(ep.create, toBody(form), multipart)).data,
  update: async (id, form) => (await api.put(ep.update(id), toBody(form), multipart)).data,
  remove: async (id) => (await api.delete(ep.remove(id))).data,
  approve: async (id) => (await api.put(ep.updateStatus(id), { status: 2 })).data,
  reject: async (id, remarks) => (await api.put(ep.updateStatus(id), { status: 3, remarks })).data,
};
