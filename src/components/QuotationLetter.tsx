import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Package, ScrollText, Plus, Trash2, Save, Send, List, FileText, Calendar, Search, MapPin, AlignLeft, Fuel } from "lucide-react";
import DateField from "./DateField";
import SearchSelect from "./Select";
import { toast } from "./Toast";
import "../assets/styles/sales-form.css";
import "../assets/styles/quotation-table.css";

const n = (v) => Number(v) || 0;

/* Vehicle age options shown before Vehicle Type */
const VEHICLE_AGES = ["New", "Old"];

const blankRow = () => ({ id: Math.random().toString(36).slice(2), vehicleAge: "", vehicleType: "", days: "", km: "", shift: "", location: "", acAmount: "", acExtraKm: "", acExtraHr: "", acKmpl: "", nonAmount: "", nonExtraKm: "", nonExtraHr: "", nonKmpl: "" });

/* Terms from the Dinesh Travels quotation format. {diesel} is replaced by the diesel price entered above. */
export const QUOTE_TERMS = [
  "The quoted rates include all vehicle maintenance costs. Any increase or decrease in diesel prices will be adjusted accordingly. The current diesel price considered is ₹{diesel} per litre.",
  "Experienced and professional drivers will be provided.",
  "Drivers will be provided with uniforms and ID cards; all vehicles will be equipped with seat covers, curtains and audio systems, and a dedicated supervisor will be assigned for operational coordination.",
  "Payment shall be made within 15 days from the date of invoice submission.",
  "GST of 18% will be charged extra, as applicable.",
  "Toll charges, if applicable, will be billed at actuals.",
  "GPS tracking facilities will be provided in all vehicles.",
  "A replacement vehicle will be provided in case of scheduled maintenance or vehicle breakdown.",
  "A minimum lock-in period of 5 years shall apply to new vehicles, and 2 years for vehicles aged between 2 and 5 years.",
  "Public holidays will be considered chargeable days and will not be deducted from the monthly billing.",
  "This quotation is valid for 30 days from the date of submission.",
];

/* Greetings from the Dinesh Travels quotation format */
export const GREETING = "Respected Sir/Madam,";
export const CLOSING = ["Thanking you,", "Yours faithfully"];
export const SIGNATORY = ["Dinesh Travels", "Proprietor"];

const i0 = (k) => (k.startsWith("ac") ? "ac" : k.startsWith("non") ? "nac" : "");
const FIELDS = [
  ["days", "No. of working days", "number"], ["km", "Monthly Km", "number"], ["shift", "Shift", "text"], ["location", "Location", "text"],
  ["acAmount", "Amount", "number"], ["acExtraKm", "Extra Km", "number"], ["acExtraHr", "Extra Hr", "number"], ["acKmpl", "KMPL", "number"],
  ["nonAmount", "Amount", "number"], ["nonExtraKm", "Extra Km", "number"], ["nonExtraHr", "Extra Hr", "number"], ["nonKmpl", "KMPL", "number"],
];

/** Create Quotation page – same look as the other sales forms, content follows the Dinesh Travels quotation format. */
export default function QuotationLetter({ customers, vehicleTypes, listPath, onSave, nextNumber, initial }: any) {
  const nav = useNavigate();
  const [f, setF] = useState<any>({ date: initial.date, place: "Hyderabad", customer: "", address: "", state: "", pincode: "", subject: "", diesel: "", rows: [blankRow(), blankRow()], extra: [""] });
  const [err, setErr] = useState<any>({});
  const [busy, setBusy] = useState<any>(false);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const setRow = (id, k, v) => setF((p) => ({ ...p, rows: p.rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)) }));
  const delRow = (id) => setF((p) => ({ ...p, rows: p.rows.length > 1 ? p.rows.filter((r) => r.id !== id) : [blankRow()] }));
  const amount = useMemo(() => f.rows.reduce((s, r) => s + (n(r.acAmount) || n(r.nonAmount)), 0), [f.rows]);

  const submit = async (status) => {
    const e: any = {};
    if (!f.customer.trim()) e.customer = "Customer name is required";
    if (!f.date) e.date = "Required";
    if (f.pincode && !/^\d{6}$/.test(f.pincode)) e.pincode = "Pincode must be 6 digits";
    const filled = f.rows.filter((r) => r.vehicleType.trim());
    if (status !== "Draft" && !filled.length) e.rows = "Add at least one vehicle";
    setErr(e);
    if (Object.keys(e).length) return toast.error(e.rows || "Please fix the highlighted fields");
    setBusy(true);
    try {
      await onSave({ status, ...f, rows: filled, amount, greeting: GREETING, closing: CLOSING, signatory: SIGNATORY, terms: [...QUOTE_TERMS.map((t) => t.replace("{diesel}", f.diesel || "____")), ...f.extra.map((t) => t.trim()).filter(Boolean)] });
    } finally { setBusy(false); }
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
        <h2><FileText size={22} /> Create Quotation</h2>
        <button type="button" className="sf-manage" onClick={() => nav(listPath)}><List size={14} style={{ verticalAlign: -2, marginRight: 6 }} />Manage Quotations</button>
      </div>

      <div className="sf-card">
        <h3><User size={18} /> Customer &amp; Quotation Info</h3>
        <div className="sf-grid">
          <div className={`sf-f ${err.customer ? "sf-err" : ""}`}>
            <label>Customer Name<i>*</i></label>
            <div className="sf-in"><Search size={16} className="lead" /><SearchSelect id="ql_customer" allowNew value={f.customer} options={customers} placeholder="Select or Add New" onChange={(v) => set("customer", v)} /></div>
            {err.customer && <small className="sf-errmsg">{err.customer}</small>}
          </div>
          <div className={`sf-f ${err.date ? "sf-err" : ""}`}>
            <label>Date<i>*</i></label>
            <div className="sf-in"><Calendar size={16} className="lead" style={{ left: 12 }} /><div style={{ width: "100%" }} className="sf-dateshell"><DateField id="ql_date" value={f.date} onChange={(v) => set("date", v)} clearable={false} /></div></div>
          </div>
          {text("place", "Place", MapPin, "Hyderabad")}
          <div className="sf-f"><label>Quotation Number</label><div className="sf-in"><FileText size={16} className="lead" /><input readOnly value="" placeholder={nextNumber ? `Auto-generated (${nextNumber})` : "Auto-generated"} /></div></div>
          {text("address", "Company Address", MapPin, "Enter company address")}
          {text("state", "State", MapPin, "Enter state")}
          {text("pincode", "Pincode", MapPin, "6 digit pincode", { inputMode: "numeric", maxLength: 6, onChange: (e) => set("pincode", e.target.value.replace(/\D/g, "")) })}
          {text("subject", "Subject (Sub)", AlignLeft, "Enter subject")}
          <div className="sf-f"><label>Current Diesel Price (₹ per litre)</label><div className="sf-in"><Fuel size={16} className="lead" /><input type="number" min="0" step="any" value={f.diesel} placeholder="Prevailing fuel rate" onChange={(e) => set("diesel", e.target.value)} /></div></div>
        </div>
      </div>

      <div className="sf-card">
        <b>{GREETING}</b>
      </div>

      <div className="sf-card">
        <h3><Package size={18} /> Quotation Items</h3>
        <div className="ql-scroll">
          <table className="ql-table">
            <thead>
              <tr>
                <th rowSpan={2}>S.No</th><th rowSpan={2}>Vehicle Age</th><th rowSpan={2}>Vehicle Type</th><th rowSpan={2}>No. of working days</th><th rowSpan={2}>Monthly Km</th><th rowSpan={2}>Shift</th><th rowSpan={2}>Location</th>
                <th colSpan={4} className="ac">AC Operations</th><th colSpan={4} className="nac">Non-AC Operations</th><th rowSpan={2} />
              </tr>
              <tr>{["Amount (₹)", "Extra Km", "Extra Hr", "KMPL", "Amount (₹)", "Extra Km", "Extra Hr", "KMPL"].map((h, i) => <th key={i} className={i < 4 ? "ac" : "nac"}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {f.rows.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td className="vt">
                    <select value={r.vehicleAge} aria-label="Vehicle age" onChange={(e) => setRow(r.id, "vehicleAge", e.target.value)}>
                      <option value="">Select age</option>
                      {VEHICLE_AGES.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </td>
                  <td className="vt"><select value={r.vehicleType} aria-label="Vehicle type" onChange={(e) => setRow(r.id, "vehicleType", e.target.value)}><option value="">Select vehicle</option>{vehicleTypes.map((v) => <option key={v} value={v}>{v}</option>)}</select></td>
                  {FIELDS.map(([k, label, type]) => (
                    <td key={k} className={i0(k)}>
                      <input type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} value={r[k]} aria-label={label} onChange={(e) => setRow(r.id, k, e.target.value)} />
                    </td>
                  ))}
                  <td><button type="button" className="sf-del" aria-label="Remove row" onClick={() => delRow(r.id)}><Trash2 size={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {err.rows && <small className="sf-errmsg">{err.rows}</small>}
        <button type="button" className="sf-add" onClick={() => setF((p) => ({ ...p, rows: [...p.rows, blankRow()] }))}><Plus size={17} /> Add Item</button>
      </div>

      <div className="sf-card">
        <h3><ScrollText size={18} /> Other Terms &amp; Conditions</h3>
        <ul className="sf-defaults">{QUOTE_TERMS.map((t) => <li key={t}>{t.replace("{diesel}", f.diesel || "(prevailing fuel rate)")}</li>)}</ul>
        {f.extra.map((v, i) => (
          <div className="sf-termrow" key={i}>
            <input value={v} placeholder="Enter additional term" onChange={(e) => set("extra", f.extra.map((x, k) => (k === i ? e.target.value : x)))} />
            <button type="button" className="sf-del" aria-label="Remove" onClick={() => set("extra", f.extra.length > 1 ? f.extra.filter((_, k) => k !== i) : [""])}><Trash2 size={15} /></button>
          </div>
        ))}
        <button type="button" className="sf-more" onClick={() => set("extra", [...f.extra, ""])}><Plus size={14} /> Add More</button>
      </div>

      <div className="sf-card">
        {CLOSING.map((t) => <div key={t}>{t}</div>)}
        <div style={{ textAlign: "right", marginTop: 16 }}>
          {SIGNATORY.map((t) => <div key={t}>{t}</div>)}
        </div>
      </div>

      <div className="sf-actions">
        <button type="button" className="sf-btn ghost" disabled={busy} onClick={() => submit("Draft")}><Save size={16} /> Save as Draft</button>
        <button type="button" className="sf-btn solid" disabled={busy} onClick={() => submit("Sent")}><Send size={16} /> Create Quotation</button>
      </div>
    </div>
  );
}