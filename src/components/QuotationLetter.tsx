import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Package, ScrollText, Plus, Trash2, Save, List, FileText, Calendar, Search, MapPin, AlignLeft, Fuel } from "lucide-react";
import DateField from "./DateField";
import SearchSelect from "./Select";
import { localToday } from "../utils/helpers";
import { useMasterRows } from "../redux/stores/masterHooks";
import { VEHICLE_AGES, RATE_KEYS } from "../redux/api/quotationApi";
import { vText, vAmount, vInt, vPincode } from "../common/validation";
import "../assets/styles/sales-form.css";
import "../assets/styles/quotation-table.css";

const blankRow = (): any => ({ id: Math.random().toString(36).slice(2), vehicleAge: "", seatingCapacityId: "", seatingName: "", workingDays: "", monthlyKm: "", shift: "", location: "", ...Object.fromEntries(RATE_KEYS.map((k) => [k, ""])) });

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

const tone = (k) => (k.startsWith("non") ? "nac" : k.startsWith("ac") ? "ac" : "");
const COLS = [
  ["workingDays", "No. of working days", "number"], ["monthlyKm", "Monthly Km", "number"], ["shift", "Shift", "text"], ["location", "Location", "text"],
  ["acAmount", "AC Amount", "number"], ["acExtraKm", "AC Extra Km", "number"], ["acExtraHr", "AC Extra Hr", "number"], ["acKmpl", "AC KMPL", "number"],
  ["nonAcAmount", "Non-AC Amount", "number"], ["nonAcExtraKm", "Non-AC Extra Km", "number"], ["nonAcExtraHr", "Non-AC Extra Hr", "number"], ["nonAcKmpl", "Non-AC KMPL", "number"],
];

/* problems in one item row as { field: message }, {} when it is fine */
const rowErrors = (r) => {
  const e: any = {};
  const add = (k, m) => { if (m && !e[k]) e[k] = m; };
  add("vehicleAge", r.vehicleAge ? "" : "Select the vehicle age");
  add("seatingCapacityId", r.seatingCapacityId ? "" : "Select the seating capacity");
  add("workingDays", vInt(r.workingDays, "Working days", { required: true, min: 1, max: 31 }));
  add("monthlyKm", vInt(r.monthlyKm, "Monthly Km", { required: true, min: 1, max: 100000 }));
  add("shift", vText(r.shift, "Shift", { min: 2, max: 30 }));
  add("location", vText(r.location, "Location", { min: 2, max: 100 }));
  if (!String(r.acAmount).trim() && !String(r.nonAcAmount).trim()) add("acAmount", "Enter an AC or Non-AC amount");
  for (const [prefix, name] of [["ac", "AC"], ["nonAc", "Non-AC"]]) {
    for (const [key, label, max] of [["Amount", "Amount", 9999999], ["ExtraKm", "Extra Km", 10000], ["ExtraHr", "Extra Hr", 100000], ["Kmpl", "KMPL", 100]] as [string, string, number][]) {
      add(prefix + key, vAmount(r[prefix + key], `${name} ${label}`, { max, positive: key === "Amount" || key === "Kmpl" }));
    }
    if (!String(r[`${prefix}Amount`]).trim() && ["ExtraKm", "ExtraHr", "Kmpl"].some((k) => String(r[prefix + k]).trim())) add(`${prefix}Amount`, `Enter the ${name} amount`);
  }
  return e;
};

/** Create / Edit Quotation – content follows the Dinesh Travels quotation format. */
export default function QuotationLetter({ listPath, onSave, initial, saving }: any) {
  const nav = useNavigate();
  const editing = !!initial.id;
  const companies = useMasterRows("companies");
  const states = useMasterRows("states");
  const seatings = useMasterRows("seatingCapacity");
  const [f, setF] = useState<any>(() => ({
    place: "Hyderabad", companyId: "", customer: "", address: "", stateId: "", state: "", pincode: "", subject: "", diesel: "",
    ...initial,
    rows: initial.rows?.length ? initial.rows : [blankRow()],
    extra: initial.extra?.length ? initial.extra : [""],
  }));
  const [err, setErr] = useState<any>({});
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const setRow = (id, k, v) => { setF((p) => ({ ...p, rows: p.rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)) })); setErr((p) => ({ ...p, rows: undefined })); };
  const delRow = (id) => setF((p) => ({ ...p, rows: p.rows.length > 1 ? p.rows.filter((r) => r.id !== id) : [blankRow()] }));

  const companyName = companies.find((c) => String(c.id) === String(f.companyId))?.name ?? f.customer;
  const stateName = states.find((s) => String(s.id) === String(f.stateId))?.name ?? f.state;
  const pickCompany = (name) => {
    const c = companies.find((x) => x.name === name);
    setF((p) => ({ ...p, companyId: c?.id ?? "", customer: c?.name ?? "", address: c?.address || "" }));
    setErr((p) => ({ ...p, companyId: undefined, address: undefined }));
  };
  const pickState = (name) => {
    const s = states.find((x) => x.name === name);
    setF((p) => ({ ...p, stateId: s?.id ?? "", state: s?.name ?? "" }));
    setErr((p) => ({ ...p, stateId: undefined }));
  };

  const submit = async () => {
    const e: any = {
      companyId: f.companyId ? "" : "Select a customer",
      date: f.date ? "" : "Date is required",
      place: vText(f.place, "Place", { min: 2, max: 80 }),
      address: vText(f.address, "Company address", { min: 5, max: 250 }),
      stateId: f.stateId ? "" : "Select a state",
      pincode: vPincode(f.pincode, { required: true }),
      subject: vText(f.subject, "Subject", { min: 5, max: 200 }),
      diesel: vAmount(f.diesel, "Diesel price", { required: true, positive: true, max: 500 }),
      extra: f.extra.some((t) => t.trim().length > 500) ? "Each term must not exceed 500 characters" : "",
    };
    const rows = Object.fromEntries(f.rows.map((r) => [r.id, rowErrors(r)] as const).filter(([, x]) => Object.keys(x).length));
    if (Object.keys(rows).length) e.rows = rows;
    Object.keys(e).forEach((k) => { if (!e[k]) delete e[k]; });
    setErr(e);
    if (Object.keys(e).length) { // messages are under the fields – bring the first one into view
      setTimeout(() => document.querySelector(".sf-err, .sf [aria-invalid='true']")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
      return;
    }
    await onSave(f);
  };

  const box = (k, label, children, required = true) => (
    <div className={`sf-f ${err[k] ? "sf-err" : ""}`}>
      <label>{label}{required && <i>*</i>}</label>
      {children}
      {err[k] && <small className="sf-errmsg">{err[k]}</small>}
    </div>
  );
  const text = (k, label, Icon, ph, extra: any = {}) => box(k, label,
    <div className="sf-in"><Icon size={16} className="lead" /><input value={f[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} {...extra} /></div>);
  const liveTerms = QUOTE_TERMS.map((t) => t.replace("{diesel}", f.diesel || "(prevailing fuel rate)"));

  return (
    <div className="zpage sf">
      <div className="sf-card sf-head">
        <h2><FileText size={22} /> {editing ? "Edit" : "Create"} Quotation</h2>
        <button type="button" className="sf-manage" onClick={() => nav(listPath)}><List size={14} style={{ verticalAlign: -2, marginRight: 6 }} />Manage Quotations</button>
      </div>

      <div className="sf-card">
        <h3><User size={18} /> Customer &amp; Quotation Info</h3>
        <div className="sf-grid">
          {box("companyId", "Customer Name",
            <div className="sf-in"><Search size={16} className="lead" /><SearchSelect id="ql_customer" value={companyName} options={companies.map((c) => c.name)} placeholder="Select customer" onChange={pickCompany} /></div>)}
          {box("date", "Date",
            <div className="sf-in"><Calendar size={16} className="lead" style={{ left: 12 }} /><div style={{ width: "100%" }} className="sf-dateshell"><DateField id="ql_date" value={f.date} max={localToday()} onChange={(v) => set("date", v)} clearable={false} /></div></div>)}
          {text("place", "Place", MapPin, "Hyderabad")}
          <div className="sf-f"><label>Quotation Number</label><div className="sf-in"><FileText size={16} className="lead" /><input readOnly value={f.quoteNo || ""} placeholder="Auto-generated" /></div></div>
          {text("address", "Company Address", MapPin, "Enter company address")}
          {box("stateId", "State",
            <div className="sf-in"><MapPin size={16} className="lead" /><SearchSelect id="ql_state" value={stateName} options={states.map((s) => s.name)} placeholder="Select state" onChange={pickState} /></div>)}
          {text("pincode", "Pincode", MapPin, "6 digit pincode", { inputMode: "numeric", maxLength: 6, onChange: (e) => set("pincode", e.target.value.replace(/\D/g, "")) })}
          {text("subject", "Subject (Sub)", AlignLeft, "Enter subject", { maxLength: 200 })}
          {text("diesel", "Current Diesel Price (₹ per litre)", Fuel, "Prevailing fuel rate", { type: "number", min: 0, step: "any" })}
        </div>
      </div>

      <div className="sf-card"><b>{f.salutation || GREETING}</b></div>

      <div className="sf-card">
        <h3><Package size={18} /> Quotation Items</h3>
        <div className="ql-scroll">
          <table className="ql-table">
            <thead>
              <tr>
                <th rowSpan={2}>S.No</th><th rowSpan={2}>Vehicle Age</th><th rowSpan={2}>Seating Capacity</th><th rowSpan={2}>No. of working days</th><th rowSpan={2}>Monthly Km</th><th rowSpan={2}>Shift</th><th rowSpan={2}>Location</th>
                <th colSpan={4} className="ac">AC Operations</th><th colSpan={4} className="nac">Non-AC Operations</th><th rowSpan={2} />
              </tr>
              <tr>{["Amount (₹)", "Extra Km", "Extra Hr", "KMPL", "Amount (₹)", "Extra Km", "Extra Hr", "KMPL"].map((h, i) => <th key={i} className={i < 4 ? "ac" : "nac"}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {f.rows.map((r, i) => {
                const er = err.rows?.[r.id] || {};
                const msg = (k) => er[k] && <small className="cell-err">{er[k]}</small>;
                return (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td className="vt">
                    <select value={r.vehicleAge} aria-invalid={!!er.vehicleAge} aria-label="Vehicle age" onChange={(e) => setRow(r.id, "vehicleAge", e.target.value)}>
                      <option value="">Select age</option>
                      {VEHICLE_AGES.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                    {msg("vehicleAge")}
                  </td>
                  <td className="vt">
                    <select value={r.seatingCapacityId} aria-invalid={!!er.seatingCapacityId} aria-label="Seating capacity" onChange={(e) => setRow(r.id, "seatingCapacityId", e.target.value)}>
                      <option value="">Select seating</option>
                      {seatings.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      {r.seatingCapacityId && !seatings.some((s) => String(s.id) === String(r.seatingCapacityId)) && <option value={r.seatingCapacityId}>{r.seatingName}</option>}
                    </select>
                    {msg("seatingCapacityId")}
                  </td>
                  {COLS.map(([k, label, type]) => (
                    <td key={k} className={tone(k)}>
                      <input type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} value={r[k]} aria-label={label} aria-invalid={!!er[k]} onChange={(e) => setRow(r.id, k, e.target.value)} />
                      {msg(k)}
                    </td>
                  ))}
                  <td><button type="button" className="sf-del" aria-label="Remove row" onClick={() => delRow(r.id)}><Trash2 size={15} /></button></td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button type="button" className="sf-add" onClick={() => setF((p) => ({ ...p, rows: [...p.rows, blankRow()] }))}><Plus size={17} /> Add Item</button>
      </div>

      <div className="sf-card">
        <h3><ScrollText size={18} /> Other Terms &amp; Conditions</h3>
        <ul className="sf-defaults">{liveTerms.map((t) => <li key={t}>{t}</li>)}</ul>
        {f.extra.map((v, i) => (
          <div className="sf-termrow" key={i}>
            <input value={v} maxLength={500} placeholder="Enter additional term" onChange={(e) => set("extra", f.extra.map((x, k) => (k === i ? e.target.value : x)))} />
            <button type="button" className="sf-del" aria-label="Remove" onClick={() => set("extra", f.extra.length > 1 ? f.extra.filter((_, k) => k !== i) : [""])}><Trash2 size={15} /></button>
          </div>
        ))}
        {err.extra && <small className="sf-errmsg">{err.extra}</small>}
        <button type="button" className="sf-more" onClick={() => set("extra", [...f.extra, ""])}><Plus size={14} /> Add More</button>
      </div>

      <div className="sf-card">
        {CLOSING.map((t) => <div key={t}>{t}</div>)}
        <div style={{ textAlign: "right", marginTop: 16 }}>
          {SIGNATORY.map((t) => <div key={t}>{t}</div>)}
        </div>
      </div>

      <div className="sf-actions">
        <button type="button" className="sf-btn solid" disabled={saving} onClick={submit}><Save size={16} /> {saving ? "Saving…" : editing ? "Update Quotation" : "Create Quotation"}</button>
      </div>
    </div>
  );
}
