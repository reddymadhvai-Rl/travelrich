import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Tag, FileText, Activity, UserCheck, UserX } from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { vText, vMaxLen, vOneOf, vUnique } from "../utils/validation.js";
import { fetchExpenseHeads, createExpenseHead, updateExpenseHead, deleteExpenseHead } from "../redux/expenseHeadsSlice.js";

const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);

/* Expense Heads – same layout as States / Branches (DataPage); data comes from redux/expenseHeadsSlice.js. API: /admin/expenseHeads/list | create | update/:id | delete/:id  ({ title, narration, status }) */
export default function ExpenseHeadsPage() {
  const dispatch = useDispatch();
  const { list: rows, loading, saving } = useSelector((s) => s.expenseHeads);
  const [busyId, setBusyId] = useState(null); // row currently being deleted / toggled
  const load = () => dispatch(fetchExpenseHeads()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load expense heads")));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (thunk, okMsg, failMsg, rowId = null) => {
    setBusyId(rowId);
    try {
      const res = await dispatch(thunk).unwrap();
      toast.success(res?.message || okMsg);
      await load();
      return true;
    } catch (m) { toast.error(msgOf(m, failMsg)); return false; } finally { setBusyId(null); }
  };
  const toBody = (d) => ({ title: d.title, narration: d.narration, status: d.status === "Active" });
  const remote = {
    rows, loading, saving, busyId, reload: load,
    validate: (f, editId, all) => ({
      title: vText(f.title, "Expense head title", { min: 2, max: 50, re: /^[A-Za-z][A-Za-z0-9 &/()-]*$/, reMsg: "Title can contain only letters, numbers, spaces, & / ( ) and -" })
        || vUnique(f.title, all.filter((x) => x.id !== editId).map((x) => x.title), "Expense head"),
      narration: vMaxLen(f.narration, "Narration"),
      status: vOneOf(f.status, ["Active", "Inactive"]),
    }),
    onSave: (d, editId) => (editId !== null
      ? run(updateExpenseHead({ id: editId, ...toBody(d) }), "Expense head updated successfully", "Could not update expense head")
      : run(createExpenseHead(toBody(d)), "Expense head added successfully", "Could not add expense head")),
    onDelete: (r) => run(deleteExpenseHead(r.id), "Expense head deleted successfully", "Could not delete expense head", r.id),
    onToggle: (r) => run(updateExpenseHead({ id: r.id, ...toBody({ ...r, status: r.status === "Active" ? "Inactive" : "Active" }) }), "Expense head updated successfully", "Could not update expense head", r.id),
  };
  return (
    <DataPage
      title="Expense Heads" singular="Expense Head" idPrefix="EH" remote={remote} noDuplicate
      subtitle="Categories used when recording expenses"
      tabs={[
        { label: "All Heads", icon: Tag },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "Inactive", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "title", label: "Expense Head Title", icon: Tag, primary: true },
        { key: "narration", label: "Narration", icon: FileText },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "title", label: "Expense Head Title", required: true, placeholder: "e.g. Toll" },
        { key: "narration", label: "Narration", type: "textarea", placeholder: "Enter narration" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
