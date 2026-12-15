import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MoreHorizontal, Plus, Pencil, Eye, Trash2, FileDown, ReceiptText, ShieldCheck, ShieldOff, Users } from "lucide-react";
import { toast } from "../../components/Toast";
import { Menu } from "../../components/DataPage";
import ConfirmDialog from "../components/Modal/ConfirmDialog";
import { usePagination } from "../../components/Pagination";
import SearchBar from "../../components/SearchBar";
import { applyFilters, countFilters } from "../../components/FilterPanel";
import { useStore } from "../../redux/stores/masterStore";
import { payslipStore } from "../../redux/stores/teamStore";
import { PayslipSheet, calcPayslip, money, showMonth } from "../../utils/payslipShared";
import "../../assets/styles/payslip-form.css";

/* Payslips → Manage. Same layout as Manage Vehicles (tabs, search + filters, icon actions, total count).
   "Generate PDF" opens the print dialog for that payslip – choose "Save as PDF" as the destination. */
const TYPE_NAME = { with: "With Statutory", without: "Without Statutory", staff: "Staff" };
const typeTone = (t) => (t === "with" ? "st-blue" : t === "staff" ? "st-teal" : "st-orange");

export default function PayslipManage() {
  const nav = useNavigate();
  const saved = useStore(payslipStore);
  const [tab, setTab] = useState<any>(0);
  const [q, setQ] = useState<any>("");
  const [fv, setFv] = useState<any>({});
  const [fMode, setFMode] = useState<any>("all");
  const [confirm, setConfirm] = useState<any>(null);
  const [printing, setPrinting] = useState<any>(null); // payslip currently being turned into a PDF

  /* flat rows so search and filters can read every value */
  const all = useMemo(() => [...saved].reverse().map((p) => {
    const c = calcPayslip(p.form, p.type);
    return {
      id: p.id, type: p.type, typeName: TYPE_NAME[p.type], raw: p,
      name: p.form.name, empId: p.form.empId, designation: p.form.designation, department: p.form.department,
      month: p.form.month, monthLabel: showMonth(p.form.month), earnings: c.earnings, deductions: c.deductions, net: c.net,
    };
  }), [saved]);

  const tabs = [
    { label: "All Payslips", icon: ReceiptText, test: () => true },
    { label: "With Statutory", icon: ShieldCheck, test: (r) => r.type === "with" },
    { label: "Without Statutory", icon: ShieldOff, test: (r) => r.type === "without" },
    { label: "Staff", icon: Users, test: (r) => r.type === "staff" },
  ];

  const optionsOf = (k) => [...new Set(all.map((r) => r[k]).filter(Boolean))].map(String);
  const filterDefs = [
    { key: "typeName", label: "Type", kind: "select", options: optionsOf("typeName") },
    { key: "monthLabel", label: "Salary Month", kind: "select", options: optionsOf("monthLabel") },
    { key: "designation", label: "Designation", kind: "select", options: optionsOf("designation") },
    { key: "department", label: "Department", kind: "select", options: optionsOf("department") },
  ];

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(all.filter(tabs[tab].test), filterDefs, fv, fMode)
      .filter((r) => !t || [r.id, r.name, r.empId, r.typeName, r.monthLabel].some((v) => String(v || "").toLowerCase().includes(t))); // eslint-disable-line
  }, [all, tab, q, fv, fMode]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);

  /* print once the hidden payslip has been drawn */
  useEffect(() => {
    if (!printing) return undefined;
    const t = setTimeout(() => { window.print(); setPrinting(null); }, 150);
    return () => clearTimeout(t);
  }, [printing]);

  const remove = (r) => setConfirm({
    tone: "danger", title: "Delete payslip?", message: `${r.id} (${r.name}) will be permanently removed. This action cannot be undone.`,
    confirmLabel: "Yes, delete",
    run: () => { payslipStore.set((l) => l.filter((x) => x.id !== r.id)); toast.success("Payslip deleted"); },
  });

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Manage payslips. Click an employee to view the payslip, or use Generate PDF to download or print it.</p>
        <button className="zbtn" onClick={() => nav("/payslips/add")}><Plus size={15} /> Add Payslip</button>
      </div>

      <div className="zcard no-print">
        <div className="ztabs">
          {tabs.map((t, i) => (
            <button key={t.label} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
              <t.icon size={16} />{t.label}
              <span style={{ marginLeft: 6, opacity: 0.7 }}>({all.filter(t.test).length})</span>
            </button>
          ))}
        </div>

        <div className="zbar">
          <div className="zbar-l" />
          <div className="zbar-r">
            <SearchBar value={q} onSearch={setQ} placeholder="Search payslips" defs={filterDefs} fv={fv} onFv={setFv} mode={fMode} onMode={setFMode} />
          </div>
        </div>

        <div className="zscroll zscroll-fit">
          <table className="ztable">
            <thead>
              <tr>
                <th className="idcol">ID</th><th>Employee</th><th>Employee ID</th><th>Type</th><th>Salary Month</th>
                <th style={{ textAlign: "right" }}>Total Earnings</th><th style={{ textAlign: "right" }}>Deductions</th><th style={{ textAlign: "right" }}>Net Salary</th>
                <th className="actcol">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  <td className="idcol"><span className="zchip">{r.id}</span></td>
                  <td className="prim"><button type="button" className="zlink" onClick={() => nav(`/payslips/${r.id}`)}>{r.name}</button></td>
                  <td>{r.empId || <span className="zmuted">N/A</span>}</td>
                  <td className="zst"><span className={`zpill ${typeTone(r.type)}`}>{r.typeName}</span></td>
                  <td>{r.monthLabel}</td>
                  <td style={{ textAlign: "right" }}>₹ {money(r.earnings)}</td>
                  <td style={{ textAlign: "right" }}>₹ {money(r.deductions)}</td>
                  <td style={{ textAlign: "right", fontWeight: 700 }}>₹ {money(r.net)}</td>
                  <td className="actcol">
                    <span className="zacts">
                      <button onClick={() => setPrinting(r.raw)} title="Generate PDF" aria-label="Generate PDF"><FileDown size={16} /></button>
                      <button onClick={() => nav(`/payslips/${r.id}/edit`)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
                      <button className="del" onClick={() => remove(r)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
                      <Menu align="right" fixed trigger={() => <button title="More" aria-label="More"><MoreHorizontal size={16} /></button>}>
                        <button onClick={() => nav(`/payslips/${r.id}`)}><Eye size={15} /> View</button>
                      </Menu>
                    </span>
                  </td>
                </tr>
              ))}
              {!list.length && <tr><td className="zempty" colSpan={9}>{saved.length ? "No payslips found" : "No payslips yet – click Add Payslip to create one"}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{list.length}</b></div>
        {pager}
      </div>

      {printing && (
        <div className="ps-hidden-print" aria-hidden="true">
          <PayslipSheet form={printing.form} type={printing.type} />
        </div>
      )}
      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}