import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Eye, CalendarDays } from "lucide-react";
import { toast } from "../../components/Toast";
import ConfirmDialog from "../components/Modal/ConfirmDialog";
import { usePagination } from "../../components/Pagination";
import SearchBar from "../../components/SearchBar";
import { applyFilters } from "../../components/FilterPanel";
import { useStore } from "../../redux/stores/masterStore";
import { payrollSetupStore } from "../../redux/stores/teamStore";
import { money, showMonth } from "../../utils/payslipShared";
import "../../assets/styles/payslip-form.css";

/* Attendance → Payroll Setup → Manage.  One row per salary month.
   Status is Completed once every employee's salary for that month is paid, otherwise Pending. */
export default function PayrollSetupManage() {
  const nav = useNavigate();
  const saved = useStore(payrollSetupStore);
  const [q, setQ] = useState<any>("");
  const [fv, setFv] = useState<any>({});
  const [fMode, setFMode] = useState<any>("all");
  const [confirm, setConfirm] = useState<any>(null);

  const all = useMemo(() => [...saved].sort((a, b) => a.month.localeCompare(b.month)).map((r) => {
    const paid = r.entries.filter((e) => e.payStatus === "Completed").length;
    return {
      ...r, monthLabel: showMonth(r.month), count: r.entries.length, paid,
      total: r.entries.reduce((t, e) => t + Number(e.salary || 0), 0),
      payStatus: r.entries.length && paid === r.entries.length ? "Completed" : "Pending",
    };
  }), [saved]);

  const filterDefs = [
    { key: "payStatus", label: "Salary Status", kind: "select", options: ["Completed", "Pending"] },
  ];
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(all, filterDefs, fv, fMode)
      .filter((r) => !t || [r.id, r.monthLabel, r.month].some((v) => String(v || "").toLowerCase().includes(t))); // eslint-disable-line
  }, [all, q, fv, fMode]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Month-wise payroll setup. Each month shows whether salary is completed or pending. Use View to see every employee for that month.</p>
        <button className="zbtn" onClick={() => nav("/attendance/payroll-setup/add")}><Plus size={15} /> Add Payroll Setup</button>
      </div>

      <div className="zcard">
        <div className="zbar">
          <div className="zbar-l" />
          <div className="zbar-r">
            <SearchBar value={q} onSearch={setQ} placeholder="Search month" defs={filterDefs} fv={fv} onFv={setFv} mode={fMode} onMode={setFMode} />
          </div>
        </div>

        <div className="zscroll zscroll-fit">
          <table className="ztable">
            <thead>
              <tr>
                <th className="idcol">SL No</th><th>Salary Month</th>
                <th style={{ textAlign: "right" }}>Employees</th>
                <th>Payroll Setup Status</th><th className="actcol">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  <td className="idcol"><span className="zchip">{list.indexOf(r) + 1}</span></td>
                  <td className="prim"><CalendarDays size={14} style={{ marginRight: 6, verticalAlign: "-2px", opacity: 0.6 }} />{r.monthLabel}</td>
                  <td style={{ textAlign: "right" }}>{r.count}</td>
                  <td className="zst"><span className={`zpill ${r.payStatus === "Completed" ? "st-teal" : "st-orange"}`}>{r.payStatus}</span></td>
                  <td className="actcol">
                    <span className="zacts">
                      {r.payStatus === "Completed" && <>
                        <button onClick={() => nav(`/attendance/payroll-setup/${r.id}`)} title="View" aria-label="View"><Eye size={16} /></button>
                        <button onClick={() => nav(`/attendance/payroll-setup/${r.id}/edit`)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
                      </>}
                      {r.payStatus === "Pending" && <button className="del" onClick={() => remove(r)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>}
                    </span>
                  </td>
                </tr>
              ))}
              {!list.length && <tr><td className="zempty" colSpan={5}>{saved.length ? "No payroll setup found" : "No payroll setup yet – click Add Payroll Setup to create one"}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{list.length}</b></div>
        {pager}
      </div>
      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}