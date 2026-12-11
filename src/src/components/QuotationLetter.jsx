import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Save, Send, List } from "lucide-react";
import DateField from "./DateField.jsx";
import SearchSelect from "./SearchSelect.jsx";
import { toast } from "./Toast.jsx";
import header from "../assets/dinesh-travels-header.png";
import footer from "../assets/dinesh-travels-footer.png";
import "../quotation-letter.css";

const n = (v) => Number(v) || 0;
const blankRow = () => ({ id: Math.random().toString(36).slice(2), vehicleType: "", days: "", km: "", shift: "", location: "", acAmount: "", acExtraKm: "", acExtraHr: "", acKmpl: "", nonAmount: "", nonExtraKm: "", nonExtraHr: "", nonKmpl: "" });

/* Fixed wording from the Dinesh Travels quotation format. Term 1 carries the diesel rate input. */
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

const COLS = [
  ["vehicleType", "Vehicle Type", "text"], ["days", "No. of working days", "number"], ["km", "Monthly Km", "number"], ["shift", "Shift", "text"], ["location", "Location", "text"],
  ["acAmount", "Amount", "number"], ["acExtraKm", "Extra Km", "number"], ["acExtraHr", "Extra Hr", "number"], ["acKmpl", "KMPL", "number"],
  ["nonAmount", "Amount", "number"], ["nonExtraKm", "Extra Km", "number"], ["nonExtraHr", "Extra Hr", "number"], ["nonKmpl", "KMPL", "number"],
];

/** Quotation page laid out like the Dinesh Travels quotation letter. */
export default function QuotationLetter({ customers, vehicleTypes, listPath, onSave, nextNumber, initial }) {
  const nav = useNavigate();
  const [f, setF] = useState({
    date: initial.date, place: "Hyderabad", customer: "", address: "", state: "", pincode: "", subject: "", diesel: "",
    rows: [blankRow(), blankRow()], terms: QUOTE_TERMS,
  });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const setRow = (id, k, v) => setF((p) => ({ ...p, rows: p.rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)) }));
  const delRow = (id) => setF((p) => ({ ...p, rows: p.rows.length > 1 ? p.rows.filter((r) => r.id !== id) : [blankRow()] }));
  const setTerm = (i, v) => setF((p) => ({ ...p, terms: p.terms.map((t, k) => (k === i ? v : t)) }));
  const delTerm = (i) => setF((p) => ({ ...p, terms: p.terms.filter((_, k) => k !== i) }));
  const amount = useMemo(() => f.rows.reduce((s, r) => s + (n(r.acAmount) || n(r.nonAmount)), 0), [f.rows]);

  const submit = async (status) => {
    const e = {};
    if (!f.customer.trim()) e.customer = "Client company name is required";
    if (!f.date) e.date = "Required";
    if (f.pincode && !/^\d{6}$/.test(f.pincode)) e.pincode = "Pincode must be 6 digits";
    const filled = f.rows.filter((r) => r.vehicleType.trim());
    if (status !== "Draft" && !filled.length) e.rows = "Add at least one vehicle row";
    setErr(e);
    if (Object.keys(e).length) return toast.error(e.rows || "Please fix the highlighted fields");
    setBusy(true);
    try {
      await onSave({
        status, ...f, rows: filled, amount,
        terms: f.terms.map((t) => t.replace("{diesel}", f.diesel || "____").trim()).filter(Boolean),
      });
    } finally { setBusy(false); }
  };

  return (
    <div className="ql-wrap">
      <div className="ql-bar">
        <h2>Create Quotation <small>{nextNumber && `(${nextNumber})`}</small></h2>
        <button type="button" className="ql-link" onClick={() => nav(listPath)}><List size={14} /> Manage Quotations</button>
      </div>

      <div className="ql-page">
        <div className="ql-top">
          <img src={header} alt="Dinesh Travels – Your Safety Our Responsibility" className="ql-logo" />
          <div className="ql-date">
            <label>Date:</label>
            <div className={err.date ? "ql-bad" : ""}><DateField id="ql_date" value={f.date} onChange={(v) => set("date", v)} clearable={false} /></div>
            <input value={f.place} onChange={(e) => set("place", e.target.value)} aria-label="Place" />
          </div>
        </div>

        <div className="ql-to">
          <p>To<br />The Manager</p>
          <div className={err.customer ? "ql-bad" : ""}>
            <SearchSelect id="ql_customer" allowNew value={f.customer} options={customers} placeholder="Client Company Name" onChange={(v) => set("customer", v)} />
            {err.customer && <small className="ql-msg">{err.customer}</small>}
          </div>
          <input value={f.address} placeholder="Company Address" onChange={(e) => set("address", e.target.value)} />
          <div className="ql-two">
            <input value={f.state} placeholder="State" onChange={(e) => set("state", e.target.value)} />
            <input className={err.pincode ? "ql-bad" : ""} value={f.pincode} placeholder="Pincode" inputMode="numeric" maxLength={6} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, ""))} />
            <input value="India" readOnly aria-label="Country" />
          </div>
          {err.pincode && <small className="ql-msg">{err.pincode}</small>}
        </div>

        <p className="ql-b">Respected Sir/Madam,</p>
        <div className="ql-sub"><b>Sub:</b><input value={f.subject} placeholder="Enter subject" onChange={(e) => set("subject", e.target.value)} /></div>

        <div className="ql-scroll">
          <table className="ql-table">
            <thead>
              <tr>
                <th rowSpan={2}>S.No</th><th rowSpan={2}>Vehicle Type</th><th rowSpan={2}>No. of working days</th><th rowSpan={2}>Monthly Km</th><th rowSpan={2}>Shift</th><th rowSpan={2}>Location</th>
                <th colSpan={4}>AC Operations</th><th colSpan={4}>Non-AC Operations</th><th rowSpan={2} />
              </tr>
              <tr>{["Amount", "Extra Km", "Extra Hr", "KMPL", "Amount", "Extra Km", "Extra Hr", "KMPL"].map((h, i) => <th key={i}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {f.rows.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  {COLS.map(([k, label, type]) => (
                    <td key={k}>
                      {k === "vehicleType"
                        ? <SearchSelect id={`ql_v_${r.id}`} allowNew value={r.vehicleType} options={vehicleTypes} placeholder="Vehicle" onChange={(v) => setRow(r.id, k, v)} />
                        : <input type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} value={r[k]} aria-label={label} onChange={(e) => setRow(r.id, k, e.target.value)} />}
                    </td>
                  ))}
                  <td><button type="button" className="ql-del" aria-label="Remove row" onClick={() => delRow(r.id)}><Trash2 size={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {err.rows && <small className="ql-msg">{err.rows}</small>}
        <button type="button" className="ql-add" onClick={() => setF((p) => ({ ...p, rows: [...p.rows, blankRow()] }))}><Plus size={15} /> Add Row</button>

        <h4 className="ql-h">Other Terms &amp; Conditions:</h4>
        <label className="ql-diesel">Current diesel price (₹ per litre)<input type="number" min="0" step="any" value={f.diesel} placeholder="Prevailing fuel rate" onChange={(e) => set("diesel", e.target.value)} /></label>
        <ol className="ql-terms">
          {f.terms.map((t, i) => (
            <li key={i}>
              <textarea rows={2} value={t} onChange={(e) => setTerm(i, e.target.value)} />
              <button type="button" className="ql-del" aria-label="Remove term" onClick={() => delTerm(i)}><Trash2 size={15} /></button>
            </li>
          ))}
        </ol>
        <button type="button" className="ql-add" onClick={() => setF((p) => ({ ...p, terms: [...p.terms, ""] }))}><Plus size={15} /> Add Term</button>

        <div className="ql-sign"><p>Thanking you,<br />Yours faithfully</p><p className="r">Dinesh Travels<br />Proprietor</p></div>
        <img src={footer} alt="Dinesh Travels contact details and branches" className="ql-foot" />
      </div>

      <div className="ql-actions">
        <button type="button" className="ql-btn ghost" disabled={busy} onClick={() => submit("Draft")}><Save size={16} /> Save as Draft</button>
        <button type="button" className="ql-btn" disabled={busy} onClick={() => submit("Sent")}><Send size={16} /> Create Quotation</button>
      </div>
    </div>
  );
}
