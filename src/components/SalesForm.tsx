import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, Package, Tag, Layers, IndianRupee, Percent, Wallet, Plus, Trash2, FileText, ScrollText, Banknote,
  Send, Save, List, Hash, Settings, Paperclip, Calendar, Search, Calculator, FolderOpen, AlignLeft,
} from "lucide-react";
import DateField from "./DateField";
import SearchSelect from "./Select";
import { vParty, vMaxLen } from "../common/validation";
import { localToday } from "../utils/helpers";
import "../assets/styles/sales-form.css";

const n = (v) => Number(v) || 0;
export const money = (v) => "₹" + n(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const blankItem = () => ({ id: Math.random().toString(36).slice(2), name: "", hsn: "", qty: "1", rate: "0", tax: "0" });
export const lineAmount = (it) => n(it.qty) * n(it.rate) * (1 + n(it.tax) / 100);

/* Totals: subtotal = Σ qty × rate; discount (flat ₹) comes off the subtotal first and tax is charged on the discounted amount,
   the same way the Invoice view / withTax() work. total = (subtotal − discount) + tax */
export function calcTotals(items, discount) {
  const subtotal = items.reduce((s, it) => s + n(it.qty) * n(it.rate), 0);
  const rawTax = items.reduce((s, it) => s + (n(it.qty) * n(it.rate) * n(it.tax)) / 100, 0);
  const disc = Math.min(Math.max(n(discount), 0), subtotal);
  const tax = subtotal ? rawTax * ((subtotal - disc) / subtotal) : 0;
  return { subtotal, tax, gstPct: subtotal ? (rawTax / subtotal) * 100 : 0, total: Math.round(subtotal - disc + tax) };
}

/* Default terms shown as bullets above the "additional" input rows (quotations only) */
export const DEFAULT_TERMS = [
  "Prices quoted are valid for 30 days from the date of quotation.",
  "Delivery timeline depends on stock availability and project requirements.",
  "Any additional work not mentioned in the quotation will be charged separately.",
  "Company is not responsible for delays caused by third parties or force majeure.",
  "Warranty, if applicable, follows manufacturer or supplier terms.",
];
export const DEFAULT_PAY_TERMS = [
  "50% advance payment is required to start the work.",
  "Remaining 50% should be paid upon project completion or delivery.",
  "Payment can be made via UPI, Bank Transfer, or Cheque.",
  "No refunds once the project has been initiated.",
];

/* Greetings from the quotation letter format (quotations only) */
export const GREETING = "Respected Sir/Madam,";
export const CLOSING = ["Thanking you,", "Yours faithfully"];
export const SIGNATORY = ["Dinesh Travels", "Proprietor"];

/* Terms start empty – type a term, press "Add More" for another row */
function TermList({ title, icon: Icon, values, setValues, placeholder, defaults = [] }: any) {
  const upd = (i, v) => setValues(values.map((x, k) => (k === i ? v : x)));
  const del = (i) => setValues(values.length > 1 ? values.filter((_, k) => k !== i) : [""]);
  return (
    <div className="sf-card">
      <h3><Icon size={18} /> {title}</h3>
      {defaults.length > 0 && <ul className="sf-defaults">{defaults.map((t) => <li key={t}>{t}</li>)}</ul>}
      {values.map((v, i) => (
        <div className="sf-termrow" key={i}>
          <input value={v} placeholder={placeholder} onChange={(e) => upd(i, e.target.value)} />
          <button type="button" className="sf-del" aria-label="Remove" onClick={() => del(i)}><Trash2 size={15} /></button>
        </div>
      ))}
      <button type="button" className="sf-more" onClick={() => setValues([...values, ""])}><Plus size={14} /> Add More</button>
    </div>
  );
}

/**
 * Shared "Create Quotation / Create Invoice" page.
 * kind: "quotation" | "invoice"
 */
export default function SalesForm({ kind, customers, itemNames, initial, listPath, onSave, nextNumber }: any) {
  const nav = useNavigate();
  const isQ = kind === "quotation";
  const [f, setF] = useState<any>(() => ({
    customer: "", date: initial.date, endDate: initial.endDate, title: "", subject: "", attachments: [],
    items: [blankItem()], discount: "0", terms: [""], payTerms: [""], ...initial.values,
  }));
  const [errors, setErrors] = useState<any>({});
  const [busy, setBusy] = useState<any>(false);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: undefined })); };
  const setItem = (id, patch) => {
    setF((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));
    setErrors((p) => ({ ...p, items: undefined, rows: undefined }));
  };
  const delItem = (id) => setF((p) => ({ ...p, items: p.items.length > 1 ? p.items.filter((it) => it.id !== id) : [blankItem()] }));
  const totals = useMemo(() => calcTotals(f.items, f.discount), [f.items, f.discount]);

  const submit = async (status) => {
    const e: any = {};
    const customerErr = vParty(f.customer, "Customer name");
    if (customerErr) e.customer = customerErr;
    const titleErr = vMaxLen(f.title, 100, "Title");
    if (titleErr) e.title = titleErr;
    const subjectErr = vMaxLen(f.subject, 150, "Subject");
    if (subjectErr) e.subject = subjectErr;
    if (!f.date) e.date = "Date is required";
    if (!f.endDate) e.endDate = `${isQ ? "Valid till" : "Due date"} is required`;
    else if (f.date && f.endDate < f.date) e.endDate = isQ ? "Valid till can't be before the quotation date" : "Due date can't be before the invoice date";
    const filled = f.items.filter((it) => it.name.trim());
    if (status !== "Draft" && !filled.length) { e.items = "Add at least one item"; e.rows = { [f.items[0].id]: { name: "Item name is required" } }; }
    /* every filled row: quantity > 0, rate >= 0, tax 0-100, HSN 4-8 digits (quotations) – each message sits under its own box */
    const rows: any = {};
    const seen = new Set();
    filled.forEach((it) => {
      const r: any = {};
      const name = it.name.trim().toLowerCase();
      if (name.length > 100) r.name = "Cannot exceed 100 characters";
      else if (seen.has(name)) r.name = "This item is added more than once";
      seen.add(name);
      if (!(n(it.qty) > 0)) r.qty = "Must be greater than 0";
      else if (n(it.qty) > 100000) r.qty = "Quantity is too large";
      if (String(it.rate).trim() === "" || n(it.rate) < 0) r.rate = "Must be 0 or more";
      else if (n(it.rate) > 10000000) r.rate = "Rate is too large";
      if (n(it.tax) < 0 || n(it.tax) > 100) r.tax = "Must be 0 to 100";
      if (isQ && it.hsn && !/^\d{4,8}$/.test(it.hsn)) r.hsn = "4 to 8 digits";
      if (Object.keys(r).length) rows[it.id] = r;
    });
    if (Object.keys(rows).length) e.rows = rows;
    if (n(f.discount) < 0 || n(f.discount) > totals.subtotal) e.discount = "Discount can't exceed the subtotal";
    setErrors(e);
    if (Object.keys(e).length) {
      /* messages are under the fields – just bring the first one into view */
      setTimeout(() => document.querySelector(".sf-err, .sf [aria-invalid='true'], .sf-errmsg")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
      return;
    }
    setBusy(true);
    try {
      await onSave({
        status, customer: f.customer.trim(), date: f.date, endDate: f.endDate, title: f.title.trim(), subject: f.subject.trim(),
        attachments: f.attachments, items: filled, discount: n(f.discount), terms: [...(isQ ? DEFAULT_TERMS : []), ...f.terms.map((t) => t.trim()).filter(Boolean)],
        payTerms: [...(isQ ? DEFAULT_PAY_TERMS : []), ...f.payTerms.map((t) => t.trim()).filter(Boolean)], ...totals,
        ...(isQ ? { greeting: GREETING, closing: CLOSING, signatory: SIGNATORY } : {}),
      });
    } finally { setBusy(false); }
  };

  const dateField = (key, label) => (
    <div className={`sf-f ${errors[key] ? "sf-err" : ""}`}>
      <label>{label}<i>*</i></label>
      <div className="sf-in"><Calendar size={16} className="lead" style={{ left: 12 }} />
        <div style={{ width: "100%" }} className="sf-dateshell"><DateField id={`sf_${key}`} value={f[key]} onChange={(v) => set(key, v)} clearable={false}
          {...(key === "date" ? { max: localToday() } : { min: f.date })} /></div>
      </div>
      {errors[key] && <small className="sf-errmsg">{errors[key]}</small>}
    </div>
  );
  const numberField = (
    <div className="sf-f" key="num">
      <label>{isQ ? "Quotation Number" : "Invoice Number"}</label>
      <div className="sf-in"><Hash size={16} className="lead" /><input readOnly value="" placeholder={nextNumber ? `Auto-generated (${nextNumber})` : "Auto-generated"} /><button type="button" className="sf-gear" aria-label="Numbering settings"><Settings size={16} /></button></div>
    </div>
  );

  return (
    <div className="zpage sf">
      <div className="sf-card sf-head">
        <h2>{isQ ? <FileText size={22} /> : <ScrollText size={22} />} {isQ ? "Create Quotation" : "Create Invoice"}</h2>
        {isQ && <button type="button" className="sf-manage" onClick={() => nav(listPath)}><List size={14} style={{ verticalAlign: -2, marginRight: 6 }} />Manage Quotations</button>}
      </div>

      <div className="sf-card">
        <h3><User size={18} /> {isQ ? "Customer & Quotation Info" : "Customer & Invoice Info"}</h3>
        <div className="sf-grid">
          <div className={`sf-f ${errors.customer ? "sf-err" : ""}`}>
            <label>Customer Name<i>*</i></label>
            <div className="sf-in"><Search size={16} className="lead" />
              <SearchSelect id="sf_customer" allowNew value={f.customer} options={customers} placeholder="Select or Add New" onChange={(v) => set("customer", v)} />
            </div>
            {errors.customer && <small className="sf-errmsg">{errors.customer}</small>}
          </div>
          {dateField("date", isQ ? "Quotation Date" : "Invoice Date")}
          {dateField("endDate", isQ ? "Valid Till" : "Due Date")}
          {numberField}
          {isQ && (
            <>
              <div className={`sf-f ${errors.title ? "sf-err" : ""}`}>
                <label>Quotation Title</label>
                <div className="sf-in"><FolderOpen size={16} className="lead" /><input value={f.title} maxLength={100} placeholder="Enter Quotation Title" onChange={(e) => set("title", e.target.value)} /></div>
                {errors.title && <small className="sf-errmsg">{errors.title}</small>}
              </div>
              <div className={`sf-f ${errors.subject ? "sf-err" : ""}`}>
                <label>Subject</label>
                <div className="sf-in"><AlignLeft size={16} className="lead" /><input value={f.subject} maxLength={150} placeholder="Enter subject" onChange={(e) => set("subject", e.target.value)} /></div>
                {errors.subject && <small className="sf-errmsg">{errors.subject}</small>}
              </div>
              <div className="sf-f">
                <label>Attach File(s)</label>
                <label className="sf-file">
                  <input type="file" multiple onChange={(e) => { set("attachments", [...f.attachments, ...Array.from(e.target.files || [])]); e.target.value = ""; }} />
                  <span className="clip"><Paperclip size={16} /></span>                  <span className={`nm ${f.attachments.length ? "has" : ""}`} title={f.attachments.map((a) => a.name).join(", ")}>{f.attachments.length ? f.attachments.map((a) => a.name).join(", ") : "Click to attach file(s)"}</span>
                  {f.attachments.length > 1 && <span className="cnt">{f.attachments.length}</span>}
                </label>
              </div>
            </>
          )}
        </div>
      </div>

      {isQ && (
        <div className="sf-card">
          <b>{GREETING}</b>
        </div>
      )}

      <div className="sf-card">
        <h3><Package size={18} /> {isQ ? "Quotation Items" : "Items"}</h3>
        <div className="sf-itemswrap">
          <table className="sf-table">
            <colgroup>
              <col style={{ width: isQ ? "30%" : "36%" }} />
              {isQ && <col style={{ width: "13%" }} />}
              <col style={{ width: isQ ? "9%" : "10%" }} /><col style={{ width: "13%" }} /><col style={{ width: "11%" }} /><col style={{ width: "14%" }} /><col style={{ width: "8%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>{isQ ? "Item" : <span><Tag size={15} /> Item Name</span>}</th>
                {isQ && <th>HSN Code</th>}
                <th>{isQ ? "Qty" : <span><Layers size={15} /> Qty</span>}</th>
                <th>{isQ ? "Rate (₹)" : <span><IndianRupee size={15} /> Rate (₹)</span>}</th>
                <th>{isQ ? "Tax (%)" : <span><Percent size={15} /> Tax (%)</span>}</th>
                <th>{isQ ? "Amount (₹)" : <span><Wallet size={15} /> Amount (₹)</span>}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {f.items.map((it) => {
                const er = errors.rows?.[it.id] || {};
                const msg = (k) => er[k] && <small className="cell-err">{er[k]}</small>;
                return (
                <tr key={it.id}>
                  <td><SearchSelect id={`it_${it.id}`} allowNew value={it.name} options={itemNames} placeholder="Search item..." onChange={(v) => setItem(it.id, { name: v })} />{msg("name")}</td>
                  {isQ && <td><input value={it.hsn} placeholder="HSN Code" maxLength={8} aria-invalid={!!er.hsn} onChange={(e) => setItem(it.id, { hsn: e.target.value.replace(/\D/g, "") })} />{msg("hsn")}</td>}
                  <td><input type="number" min="0" value={it.qty} aria-invalid={!!er.qty} onChange={(e) => setItem(it.id, { qty: e.target.value })} />{msg("qty")}</td>
                  <td><input type="number" min="0" step="any" value={it.rate} aria-invalid={!!er.rate} onChange={(e) => setItem(it.id, { rate: e.target.value })} />{msg("rate")}</td>
                  <td><input type="number" min="0" max="100" step="any" value={it.tax} aria-invalid={!!er.tax} onChange={(e) => setItem(it.id, { tax: e.target.value })} />{msg("tax")}</td>
                  <td className="sf-amt">{money(lineAmount(it))}</td>
                  <td><button type="button" className="sf-del" aria-label="Remove item" onClick={() => delItem(it.id)}><Trash2 size={15} /></button></td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {errors.items && <small className="sf-errmsg">{errors.items}</small>}
        <button type="button" className="sf-add" onClick={() => setF((p) => ({ ...p, items: [...p.items, blankItem()] }))}><Plus size={17} /> Add Item</button>
      </div>

      <div className="sf-totwrap">
        <div className="sf-card sf-tot">
          <div className="row"><span className="lbl">{isQ && <Calculator size={16} />}Subtotal:</span><span>{money(totals.subtotal)}</span></div>
          {totals.tax > 0 && <div className="row"><span className="lbl">Tax:</span><span>{money(totals.tax)}</span></div>}
          <div className="row">
            <span className="lbl">{isQ && <Percent size={16} />}Discount:</span>
            <input type="number" min="0" step="any" value={f.discount} onChange={(e) => set("discount", e.target.value)} aria-invalid={!!errors.discount} />
          </div>
          {errors.discount && <small className="sf-errmsg">{errors.discount}</small>}
          <div className="row grand"><span className="lbl">{isQ && <IndianRupee size={17} />}Total:</span><span>{money(totals.total)}</span></div>
        </div>
      </div>

      <div className="sf-two">
        <TermList title="Terms & Conditions" icon={ScrollText} values={f.terms} setValues={(v) => set("terms", v)} defaults={isQ ? DEFAULT_TERMS : []}
          placeholder={isQ ? "Enter additional term" : "Enter term or condition"} />
        <TermList title="Payment Terms" icon={Banknote} values={f.payTerms} setValues={(v) => set("payTerms", v)} defaults={isQ ? DEFAULT_PAY_TERMS : []}
          placeholder={isQ ? "Enter additional payment term" : "Enter payment term"} />
      </div>

      {isQ && (
        <div className="sf-card">
          {CLOSING.map((t) => <div key={t}>{t}</div>)}
          <div style={{ textAlign: "right", marginTop: 16 }}>
            {SIGNATORY.map((t) => <div key={t}>{t}</div>)}
          </div>
        </div>
      )}

      <div className="sf-actions">
        <button type="button" className="sf-btn ghost" disabled={busy} onClick={() => submit("Draft")}><Save size={16} /> Save as Draft</button>
        <button type="button" className="sf-btn solid" disabled={busy} onClick={() => submit(isQ ? "Sent" : "Unpaid")}><Send size={16} /> {isQ ? "Create Quotation" : "Create Invoice"}</button>
      </div>
    </div>
  );
}