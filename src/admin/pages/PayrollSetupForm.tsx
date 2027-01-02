import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft, Pencil } from "lucide-react";
import { toast } from "../../components/Toast";
import { useStore } from "../../redux/stores/masterStore";
import { payrollSetupStore } from "../../redux/stores/teamStore";
import { useStaff } from "../../redux/stores/attendanceStore";
import { money, showMonth } from "../../utils/payslipShared";
import "../../assets/styles/payslip-form.css";
import "../../assets/styles/payroll-setup.css";

/* Attendance → Payroll Setup → Add / Edit / View  (one record = one salary month).
   Add  : pick the month, then type No. of Working Days + Salary (Monthly) beside every employee.
   Edit : same table for that month (plus a Paid / Pending choice per employee).
   View : read-only list of ALL employees of that month with their salary status. */
const digits = (v, dec = false) => v.replace(dec ? /[^\d.]/g : /\D/g, "");
const initials = (n) => String(n).split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

export default function PayrollSetupForm({ mode }: any) {
  const nav = useNavigate();
  const { id } = useParams();
  const view = mode === "view";
  const adding = !id && !view;
  const staff = useStaff();
  const saved = useStore(payrollSetupStore);
  const editing = id ? saved.find((r) => r.id === id) : null;

  const [month, setMonth] = useState<any>(editing?.month || thisMonth());
  const [rows, setRows] = useState<any>(() => editing
    ? editing.entries.map((e) => ({ ...e, workingDays: String(e.workingDays), salary: String(e.salary) }))
    : staff.map((s) => ({ empId: s.id, empName: s.name, role: s.role, workingDays: "", salary: "", payStatus: "Pending" })));
  const [err, setErr] = useState<any>({});
  const setRow = (i, k, v) => { setRows((p) => p.map((r, j) => (j === i ? { ...r, [k]: v } : r))); setErr((p) => ({ ...p, [`${i}${k}`]: "" })); };

  const save = (e) => {
    e.preventDefault();
    const x: any = {}; const out: any[] = [];
    if (!month) x.month = "Select the salary month";
    rows.forEach((r, i) => {
      if (!editing && !r.workingDays && !r.salary) return; // untouched row – skip
      const d = Number(r.workingDays), s = Number(r.salary);
      if (!r.workingDays) x[`${i}workingDays`] = "Required";
      else if (!Number.isInteger(d) || d < 1 || d > 31) x[`${i}workingDays`] = "1 to 31";
      if (!r.salary) x[`${i}salary`] = "Required";
      else if (!(s > 0)) x[`${i}salary`] = "Must be > 0";
      out.push({ empId: r.empId, empName: r.empName, role: r.role, workingDays: d, salary: s, payStatus: r.payStatus });
    });
    setErr(x);
    if (!out.length) { // nothing typed at all: point at the first row
      setErr({ ...x, "0workingDays": "Enter working days for at least one employee", "0salary": "Enter the salary" });
      return;
    }
    if (Object.keys(x).length) return;

    if (editing) {
      payrollSetupStore.set((l) => l.map((r) => (r.id === editing.id ? { ...r, month, entries: out } : r)));
      toast.success("Payroll setup updated");
    } else {
      const n = saved.reduce((m, r) => Math.max(m, Number(String(r.id).replace(/\D/g, "")) || 0), 0) + 1;
      payrollSetupStore.set((l) => [...l, { id: `PSU-${String(n).padStart(3, "0")}`, month, entries: out }]);
      toast.success(`Payroll setup for ${showMonth(month)} added`);
    }
    nav("/attendance/payroll-setup");
  };

  const markOne = (i) => {
    const emp = rows[i].empId;
    payrollSetupStore.set((l) => l.map((r) => (r.id === editing.id ? { ...r, entries: r.entries.map((e) => (e.empId === emp ? { ...e, payStatus: "Completed" } : e)) } : r)));
    toast.success("Salary marked as completed");
  };
  const live = view ? editing.entries : rows; // view always reads the latest store data

  if (id && !editing) return <div className="zpage"><div className="zcard" style={{ padding: 24 }}>Payroll setup not found.</div></div>;

  const title = view ? "View Payroll Setup" : editing ? "Edit Payroll Setup" : "Add Payroll Setup";
  const paid = live.filter((r) => r.payStatus === "Completed").length;
  const total = live.reduce((t, r) => t + (Number(r.salary) || 0), 0);
  return (
    <div className="zpage">
      <div className="zhead">
        <p>{view ? "All employees for this salary month." : "Choose the salary month, then enter working days and monthly salary beside each employee."}</p>
        <button type="button" className="zbtn" onClick={() => nav("/attendance/payroll-setup")}><ArrowLeft size={15} /> Manage Payroll Setup</button>
      </div>

      <form className={`pu-card ${adding ? "pu-add" : ""}`} onSubmit={save} noValidate>
        <div className="pu-head">
          <div>
            <h3>{title}{view && ` – ${showMonth(editing.month)}`}</h3>
            <p>{view ? `${paid} of ${live.length} salaries paid · Total ₹ ${money(total)}` : "Fill in working days and salary for each employee"}</p>
          </div>
          {view
            ? <span className={`zpill ${paid === live.length ? "st-teal" : "st-orange"}`}>{paid === live.length ? "Completed" : "Pending"}</span>
            : (
              <div className={`pu-field ${err.month ? "bad" : ""}`} style={{ minWidth: 200 }}>
                <input type="month" aria-label="Salary Month" value={month} onChange={(e) => { setMonth(e.target.value); setErr((p) => ({ ...p, month: "" })); }} />
                {err.month && <small>{err.month}</small>}
              </div>
            )}
        </div>

        <div className="pu-cols">
          <span>Employee</span>
          <span>No. of Working Days{!view && <span className="zreq">*</span>}</span>
          <span>Salary (Monthly){!view && <span className="zreq">*</span>}</span>
          {!adding && <span>Salary Status</span>}
        </div>

        {live.map((r, i) => (
          <div className="pu-row" key={r.empId}>
            <div className="pu-emp">
              <span className="pu-av">{initials(r.empName)}</span>
              <div><b>{r.empName}</b><small>{r.role}</small></div>
            </div>
            {view ? <span className="pu-val">{r.workingDays} days</span> : (
              <div className={`pu-field ${err[`${i}workingDays`] ? "bad" : ""}`}>
                <input inputMode="numeric" maxLength={2} placeholder="No. of Working Days" aria-label="No. of Working Days" value={r.workingDays}
                  onChange={(e) => setRow(i, "workingDays", digits(e.target.value))} />
                <span className="suf">days</span>
                {err[`${i}workingDays`] && <small>{err[`${i}workingDays`]}</small>}
              </div>
            )}
            {view ? <span className="pu-val">₹ {money(r.salary)}</span> : (
              <div className={`pu-field pre ${err[`${i}salary`] ? "bad" : ""}`}>
                <span className="pre-sym">₹</span>
                <input inputMode="decimal" maxLength={9} placeholder="Salary (Monthly)" aria-label="Salary (Monthly)" value={r.salary}
                  onChange={(e) => setRow(i, "salary", digits(e.target.value, true))} />
                {err[`${i}salary`] && <small>{err[`${i}salary`]}</small>}
              </div>
            )}
            {view ? (
              <span className="zst" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className={`zpill ${r.payStatus === "Completed" ? "st-teal" : "st-orange"}`}>{r.payStatus}</span>
                {r.payStatus === "Pending" && <button type="button" className="zlink" onClick={() => markOne(i)}>Mark paid</button>}
              </span>
            ) : editing ? (
              <div className="pu-field"><select value={r.payStatus} style={{ width: "100%", height: 42, borderRadius: 10, border: "1px solid #d0d5dd", padding: "0 10px", font: "inherit" }}
                onChange={(e) => setRow(i, "payStatus", e.target.value)}><option>Pending</option><option>Completed</option></select></div>
            ) : null}
          </div>
        ))}

        <div className="pu-foot">
          {view
            ? <button type="button" className="zbtn" onClick={() => nav(`/attendance/payroll-setup/${id}/edit`)}><Pencil size={15} /> Edit</button>
            : <button type="submit" className="zbtn"><Save size={15} /> {editing ? "Update" : "Save"}</button>}
          <button type="button" className="zbtn" style={{ background: "#fff", color: "inherit", border: "1px solid #d0d5dd" }} onClick={() => nav("/attendance/payroll-setup")}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
