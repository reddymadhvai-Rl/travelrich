import { useEffect, useState } from "react";
import { ClipboardCheck, ArrowRight, Tag, Layers, CalendarDays, IndianRupee, User, FileText, Receipt, Activity, Clock, CircleCheck, CircleX } from "lucide-react";
import DataPage from "../../components/DataPage";
import DateField from "../../components/DateField";
import { localToday } from "../../utils/helpers";
import ReviewDialog from "../../components/ReviewDialog";
import { toast } from "../../components/Toast";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { expenseRange, EXPENSE_STATUS } from "../../redux/api/expensesApi";
import { getAllExpenses, getExpenseById, approveExpense, rejectExpense } from "../../redux/slices/expenseSlice";
import { vAmount, vMaxLen, vFile } from "../../common/validation";

/* Expenses (API: /expenses/expenses_list, create, update/:id, delete/:id, getById/:id, updateStatus/:id)
   Add / edit / delete an expense with receipts; a Pending expense can be Approved or Rejected (remarks required). */
const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

const defaultRange = { ...expenseRange }; /* this month, kept before the user changes it */

export default function ExpensesPage() {
  const dispatch = useAppDispatch();
  const categories = useMasterRows("expenseCategories");       /* Expenses > Expense Category */
  const subCategories = useMasterRows("expenseSubCategories"); /* Expenses > Expense Sub Category */
  const heads = useMasterRows("expenseHeads");                 /* Expenses > Expense Head */
  const users = useMasterRows("users");                        /* API: /auth/getUsers (admin, supervisor, driver) */
  const usersError = useAppSelector((st: any) => st.users.error);
  useEffect(() => { if (usersError) toast.error(`Could not load users for "Spent By": ${usersError}`); }, [usersError]);
  const [reviewCfg, setReviewCfg] = useState<any>(null);
  const [from, setFrom] = useState<any>(expenseRange.from);
  const [to, setTo] = useState<any>(expenseRange.to);
  const reload = () => dispatch(getAllExpenses(undefined));

  /* date range of the list */
  const changeRange = (nf, nt) => {
    if (nf && nt && nf > nt) { toast.error("From date cannot be after To date"); return; }
    expenseRange.from = nf; expenseRange.to = nt; setFrom(nf); setTo(nt);
    reload();
  };

  /* Refresh button / Reset view: back to the default dates and load the list again */
  const resetRange = () => {
    expenseRange.from = defaultRange.from; expenseRange.to = defaultRange.to;
    setFrom(defaultRange.from); setTo(defaultRange.to);
    reload();
  };

  /* dependent dropdowns: category -> sub category -> head */
  const subOptions = (f) => [...new Set(subCategories.filter((s) => same(s.expenseCategory, f.expenseCategory)).map((s) => s.expenseSubCategory))];
  const headOptions = (f) => [...new Set(heads.filter((h) => same(h.expenseCategory, f.expenseCategory) && same(h.expenseSubCategory, f.expenseSubCategory)).map((h) => h.title))];

  const validate = (f) => ({
    paidAmount: vAmount(f.paidAmount, "Amount", { required: true, positive: true }),
    spendBy: f.spendBy ? "" : "Spent by is required",
    description: vMaxLen(f.description, 250, "Description"),
    receipts: vFile(f.receipts, "Receipts", { max: 5, exts: ["pdf", "jpg", "jpeg", "png"] }),
  });

  /* one icon in the Actions column -> popup with the expense details and Approve / Reject buttons */
  const review = (r) => setReviewCfg({
    title: "Approve or reject expense",
    remarksLabel: "Remarks",
    rows: [
      { label: "Spent By", value: r.employee || "N/A" },
      { label: "Expense", value: `${r.expenseCategory} › ${r.expenseSubCategory} › ${r.expenseHead}` },
      { label: "Paid Date", value: r.paidDate ? r.paidDate.split("-").reverse().join("-") : "N/A" },
      { label: "Amount", value: `₹${Number(r.paidAmount).toLocaleString("en-IN")}` },
    ],
    onApprove: async () => {
      try { const res = await dispatch(approveExpense(r.id)).unwrap(); toast.success(res?.message || "Expense approved successfully"); }
      catch (m) { toast.error(m as string); throw m; }
    },
    onReject: async (text) => {
      try { const res = await dispatch(rejectExpense({ id: r.id, remarks: text })).unwrap(); toast.success(res?.message || "Expense rejected successfully"); }
      catch (m) { toast.error(m as string); throw m; }
    },
  });

  const pending = (r) => r.expenseStatus === 1;
  const range = (
    <div className="zrange" role="group" aria-label="Paid date range">
      <CalendarDays size={16} />
      <DateField id="exp_from" value={from} max={to || undefined} clearable={false} placeholder="From" onChange={(v) => v && changeRange(v, to)} />
      <ArrowRight size={14} />
      <DateField id="exp_to" value={to} min={from || undefined} max={localToday()} clearable={false} placeholder="To" onChange={(v) => v && changeRange(from, v)} />
    </div>
  );

  return (
    <>
      <DataPage
        title="Expenses" singular="Expense" idPrefix="EX" master="expenses" noDuplicate validate={validate} barFilters={range} onRefresh={resetRange}
        loadRow={(r) => dispatch(getExpenseById(r.id)).unwrap().catch((message) => { throw { response: { data: { message } } }; })} onlyFilters={[]} /* no dropdown filters: the date range is used instead */
        statusFilter={EXPENSE_STATUS}
        subtitle="Expenses submitted by employees – approve or reject pending expenses"
        listKeys={["id", "expenseHead", "expenseCategory", "expenseSubCategory", "paidDate", "employee", "paidAmount", "status"]}
        tabs={[
          { label: "All Expenses", icon: Receipt },
          { label: "Pending", icon: Clock, test: (r) => r.status === "Pending" },
          { label: "Approved", icon: CircleCheck, test: (r) => r.status === "Approved" },
          { label: "Rejected", icon: CircleX, test: (r) => r.status === "Rejected" },
        ]}
        rowActions={[{ label: "Approve / Reject", icon: ClipboardCheck, className: "rev", inline: true, when: pending, onClick: review }]}
        columns={[
          { key: "id", label: "ID", id: true },
          { key: "expenseHead", label: "Expense Head", icon: Tag, primary: true },
          { key: "paidDate", label: "Paid Date", icon: CalendarDays, date: true },
          { key: "employee", label: "Spent By", icon: User },
          { key: "expenseCategory", label: "Expense Category", icon: Tag },
          { key: "expenseSubCategory", label: "Expense Sub Category", icon: Layers },
          { key: "paidAmount", label: "Amount", icon: IndianRupee, money: true },
          { key: "status", label: "Status", icon: Activity, badge: true },
        ]}
        fields={[
          {
            key: "expenseCategory", label: "Expense Category", type: "select", options: categories.map((c) => c.expenseCategory), required: true, half: true,
            autofill: () => ({ expenseSubCategory: "", expenseHead: "" })
          },
          {
            key: "expenseSubCategory", label: "Expense Sub Category", type: "select", optionsFn: subOptions, required: true, half: true,
            autofill: () => ({ expenseHead: "" })
          },
          { key: "expenseHead", label: "Expense Head", type: "select", optionsFn: headOptions, required: true, half: true },
          { key: "paidDate", label: "Paid Date", type: "date", iso: true, maxToday: true, required: true, half: true },
          { key: "paidAmount", label: "Amount (₹)", type: "number", required: true, half: true },
          { key: "spendBy", label: "Spent By", type: "select", options: [...new Set(users.map((u) => u.name))], required: true, half: true },
          { key: "description", label: "Description", type: "textarea", maxLength: 250, placeholder: "Enter description" },
          { key: "receipts", label: "Receipts", type: "file" },
        ]}
        viewFields={[
          { key: "employee", label: "Spent By", half: true },
          { key: "status", label: "Status", type: "select", half: true },
          { key: "remarks", label: "Remarks", type: "textarea" },
          { key: "actionBy", label: "Approved / Rejected By", half: true },
          { key: "actionAt", label: "Action On", half: true },
          { key: "createdBy", label: "Created By", half: true },
          { key: "createdAt", label: "Created On", half: true },
        ]}
      />
      <ReviewDialog cfg={reviewCfg} onClose={() => setReviewCfg(null)} />
    </>
  );
}