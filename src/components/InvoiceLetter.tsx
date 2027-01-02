import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Package, Landmark, Building2, Plus, Trash2, Save, Send, List, ScrollText, Calendar, Search, MapPin, Hash, FileText, Percent } from "lucide-react";
import DateField from "./DateField";
import SearchSelect from "./Select";
import { localToday } from "../utils/helpers";
import { useMasterRows } from "../redux/stores/masterHooks";
import "../assets/styles/sales-form.css";
import "../assets/styles/quotation-table.css";

const n = (v) => Number(v) || 0;
const money = (v) => "₹" + n(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const blankRow = (date = "") => ({ id: Math.random().toString(36).slice(2), date, vehicleType: "", vehicleNo: "", location: "", amount: "" });

/* Fixed company details from the Dinesh Travels invoice format */
export const COMPANY = {
  name: "Dinesh Travels", address: "Plot No. 92, H. No. 4-9-922/1, Lecturer’s Colony, Behind HDFC Bank, Hayathnagar, Hyderabad - 501505, Telangana, India.",
  sac: "996601", pan: "ADSPL4230C", gstin: "36ADSPL4230C1ZP",
  bank: { "Account Name": "DINESH TRAVELS", "Account Number": "50200000896565", "IFSC Code": "HDFC0001629", "Bank Name & Branch": "HDFC, SHAIKPET, HYD" },
};

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const below100 = (x) => (x < 20 ? ONES[x] : `${TENS[Math.floor(x / 10)]}${x % 10 ? " " + ONES[x % 10] : ""}`);
const below1000 = (x) => (x >= 100 ? `${ONES[Math.floor(x / 100)]} Hundred${x % 100 ? " " + below100(x % 100) : ""}` : below100(x));
/** Indian-system amount in words, e.g. 118000 → "One Lakh Eighteen Thousand Rupees Only" */
export function inWords(amount) {
  const rupees = Math.floor(n(amount)); const paise = Math.round((n(amount) - rupees) * 100);
  if (!rupees && !paise) return "";
  const parts: [number, string][] = [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"]];
  let rest = rupees; const out = [];
  parts.forEach(([v, name]) => { const q = Math.floor(rest / v); if (q) { out.push(`${below100(q)} ${name}`); rest %= v; } });
  if (rest) out.push(below1000(rest));
  return `${out.join(" ") || "Zero"} Rupees${paise ? ` and ${below100(paise)} Paise` : ""} Only`;
}

const monthLabel = (iso) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const ord = (x) => `${x}${x % 10 === 1 && x !== 11 ? "st" : x % 10 === 2 && x !== 12 ? "nd" : x % 10 === 3 && x !== 13 ? "rd" : "th"}`;
  return `Bill for the Month of 1st to ${ord(last)} ${d.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}`;
};

/** Create Invoice page – same look as the other sales forms, content follows the Dinesh Travels Tax Invoice format. */
export default function InvoiceLetter({ customers, vehicleTypes, listPath, onSave, nextNumber, initial }: any) {
  const nav = useNavigate();
  const [f, setF] = useState<any>({
    date: initial.date, poNo: "", customer: "", address: "", gstNo: "", subject: monthLabel(initial.date), rows: [blankRow(initial.date)],
    cgst: "9", sgst: "9", taxStatement: "",
  });
  const taxes = useMasterRows("taxStatements"); /* Master Data -> Tax Statement */
  const [err, setErr] = useState<any>({});
  const [busy, setBusy] = useState<any>(false);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const setRow = (id, k, v) => {
    setF((p) => ({ ...p, rows: p.rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)) }));
    setErr((p) => ({ ...p, rows: undefined }));
  };
  const delRow = (id) => setF((p) => ({ ...p, rows: p.rows.length > 1 ? p.rows.filter((r) => r.id !== id) : [blankRow(p.date)] }));

  const t = useMemo(() => {
    const taxable = f.rows.reduce((s, r) => s + n(r.amount), 0);
    const cgst = (taxable * n(f.cgst)) / 100, sgst = (taxable * n(f.sgst)) / 100;
    return { taxable, cgst, sgst, grand: Math.round(taxable + cgst + sgst) };
  }, [f.rows, f.cgst, f.sgst]);

  const submit = async (status) => {
    const e: any = {};
    if (!f.customer.trim()) e.customer = "Customer name is required";
    if (!f.date) e.date = "Date is required";
    if (f.gstNo && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/i.test(f.gstNo.trim())) e.gstNo = "Enter a valid 15 character GSTIN";
    if (n(f.cgst) < 0 || n(f.cgst) > 50) e.cgst = "CGST must be between 0 and 50";
    if (n(f.sgst) < 0 || n(f.sgst) > 50) e.sgst = "SGST must be between 0 and 50";
    const filled = f.rows.filter((r) => r.vehicleType.trim() || n(r.amount));
    if (status !== "Draft" && !filled.length) e.rows = "Add at least one line";
    setErr(e);
    if (Object.keys(e).length) { // messages are under the fields – bring the first one into view
      setTimeout(() => document.querySelector(".sf-err, .sf-errmsg")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
      return;
    }
    setBusy(true);
    try { await onSave({ status, ...f, rows: filled, ...t, words: inWords(t.grand) }); } finally { setBusy(false); }
  };

  const text = (k, label, Icon, ph, extra: any = {}) => (
    <div className={`sf-f ${err[k] ? "sf-err" : ""}`}>
      <label>{label}</label>
      <div className="sf-in"><Icon size={16} className="lead" /><input value={f[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} {...extra} /></div>
      {err[k] && <small className="sf-errmsg">{err[k]}</small>}
    </div>
  );

  return (
    <div className="zpage sf">
      <div className="sf-card sf-head">
        <h2><ScrollText size={22} /> Create Tax Invoice</h2>
        <button type="button" className="sf-manage" onClick={() => nav(listPath)}><List size={14} style={{ verticalAlign: -2, marginRight: 6 }} />Manage Invoices</button>
      </div>

      <div className="sf-card">
        <h3><Building2 size={18} /> {COMPANY.name}</h3>
        <p style={{ margin: "0 0 8px", fontSize: 13, color: "#475569" }}>{COMPANY.address}</p>
        <p style={{ margin: 0, fontSize: 13 }}><b>SAC Code:</b> {COMPANY.sac} &nbsp;·&nbsp; <b>Income Tax PAN No:</b> {COMPANY.pan} &nbsp;·&nbsp; <b>GSTIN No:</b> {COMPANY.gstin}</p>
      </div>

      <div className="sf-card">
        <h3><User size={18} /> Customer &amp; Invoice Info</h3>
        <div className="sf-grid">
          <div className={`sf-f ${err.customer ? "sf-err" : ""}`}>
            <label>Customer (Company Name)<i>*</i></label>
            <div className="sf-in"><Search size={16} className="lead" /><SearchSelect id="il_customer" allowNew value={f.customer} options={customers} placeholder="Select or Add New" onChange={(v) => set("customer", v)} /></div>
            {err.customer && <small className="sf-errmsg">{err.customer}</small>}
          </div>
          <div className={`sf-f ${err.date ? "sf-err" : ""}`}>
            <label>Date<i>*</i></label>
            <div className="sf-in"><Calendar size={16} className="lead" style={{ left: 12 }} /><div style={{ width: "100%" }} className="sf-dateshell"><DateField id="il_date" value={f.date} max={localToday()} onChange={(v) => { setF((p) => ({ ...p, date: v, subject: monthLabel(v) })); setErr((p) => ({ ...p, date: undefined })); }} clearable={false} /></div></div>
            {err.date && <small className="sf-errmsg">{err.date}</small>}
          </div>
          <div className="sf-f"><label>Invoice No</label><div className="sf-in"><Hash size={16} className="lead" /><input readOnly value="" placeholder={nextNumber ? `Auto-generated (${nextNumber})` : "Auto-generated"} /></div></div>
          {text("poNo", "PO No", FileText, "Enter PO number")}
          {text("address", "Client Address", MapPin, "Enter client address")}
          {text("gstNo", "GST No", Hash, "Client GSTIN", { maxLength: 15, onChange: (e) => set("gstNo", e.target.value.toUpperCase()) })}
          {text("subject", "Sub", FileText, "Bill for the Month of ...")}
        </div>
      </div>

      <div className="sf-card">
        <h3><Package size={18} /> Invoice Items</h3>
        <div className="ql-scroll">
          <table className="ql-table" style={{ minWidth: 820 }}>
            <thead><tr><th>S.No</th><th>Date</th><th>Type of vehicle</th><th>Vehicle No</th><th>Location</th><th>Amount (₹)</th><th /></tr></thead>
            <tbody>
              {f.rows.map((r, i) => {
                const none = !!err.rows && i === 0; // nothing filled in: mark the first line
                return (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td style={{ minWidth: 150 }}><input type="date" value={r.date} max={localToday()} aria-label="Date" onChange={(e) => setRow(r.id, "date", e.target.value)} /></td>
                  <td className="vt"><select value={r.vehicleType} aria-invalid={none} aria-label="Type of vehicle" onChange={(e) => setRow(r.id, "vehicleType", e.target.value)}><option value="">Select vehicle</option>{vehicleTypes.map((v) => <option key={v} value={v}>{v}</option>)}</select>{none && <small className="cell-err">Select a vehicle type</small>}</td>
                  <td><input value={r.vehicleNo} placeholder="TS 09 UA 1234" aria-label="Vehicle No" onChange={(e) => setRow(r.id, "vehicleNo", e.target.value.toUpperCase())} /></td>
                  <td style={{ minWidth: 160 }}><input value={r.location} placeholder="Location" aria-label="Location" onChange={(e) => setRow(r.id, "location", e.target.value)} /></td>
                  <td><input type="number" min="0" step="any" value={r.amount} aria-label="Amount" aria-invalid={none} onChange={(e) => setRow(r.id, "amount", e.target.value)} />{none && <small className="cell-err">Enter the amount</small>}</td>
                  <td><button type="button" className="sf-del" aria-label="Remove row" onClick={() => delRow(r.id)}><Trash2 size={15} /></button></td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {err.rows && <small className="sf-errmsg">{err.rows}</small>}
        <button type="button" className="sf-add" onClick={() => setF((p) => ({ ...p, rows: [...p.rows, blankRow(p.date)] }))}><Plus size={17} /> Add Item</button>
      </div>

      <div className="sf-two">
        <div className="sf-card">
          <h3><Percent size={18} /> Tax</h3>
          <div className="sf-f" style={{ marginBottom: 10 }}>
            <label>Tax Statement</label>
            <div className="sf-in"><FileText size={16} className="lead" /><SearchSelect id="il_tax" value={f.taxStatement} options={taxes.map((x) => x.name)} placeholder="Select tax statement" onChange={(v) => set("taxStatement", v)} /></div>
          </div>
          <div className="sf-grid">
            {text("cgst", "CGST %", Percent, "9", { type: "number", min: 0, step: "any" })}
            {text("sgst", "SGST %", Percent, "9", { type: "number", min: 0, step: "any" })}
          </div>
        </div>
        <div className="sf-card sf-tot">
          <div className="row"><span className="lbl">Total Taxable Value:</span><span>{money(t.taxable)}</span></div>
          <div className="row"><span className="lbl">CGST {n(f.cgst)}%:</span><span>{money(t.cgst)}</span></div>
          <div className="row"><span className="lbl">SGST {n(f.sgst)}%:</span><span>{money(t.sgst)}</span></div>
          <div className="row grand"><span className="lbl">Grand Total:</span><span>{money(t.grand)}</span></div>
          <p style={{ margin: "10px 0 0", fontSize: 12, color: "#475569" }}><b>Total amount (in words):</b> {inWords(t.grand) || "—"}</p>
        </div>
      </div>

      <div className="sf-card">
        <h3><Landmark size={18} /> Bank Details</h3>
        <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 14px", fontSize: 13 }}>
          {Object.entries(COMPANY.bank).map(([k, v]) => <><b key={k}>{k}</b><span key={k + v}>: {v}</span></>)}
        </div>
      </div>

      <div className="sf-actions">
        <button type="button" className="sf-btn ghost" disabled={busy} onClick={() => submit("Draft")}><Save size={16} /> Save as Draft</button>
        <button type="button" className="sf-btn solid" disabled={busy} onClick={() => submit("Unpaid")}><Send size={16} /> Create Invoice</button>
      </div>
    </div>
  );
}