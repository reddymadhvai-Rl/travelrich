import { useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Printer, RotateCcw, Save, List } from "lucide-react";
import { useStore } from "../../redux/stores/masterStore";
import { payslipStore } from "../../redux/stores/teamStore";
import { BLANK, SECTIONS, TYPES, PayslipSheet, calcPayslip, num, showsField } from "../../utils/payslipShared";
import "../../assets/styles/payslip-form.css";

/* Payslips → Add / Edit.
   Form on the left, live payslip on the right. Pick a payslip type and only that type's fields are shown
   (Driver with Statutory is the default; Staff has its own simpler layout). Save adds it to Manage Payslips, where the PDF can be generated any time. */
const SHEET_W = 794;

/* scale the A4 sheet down to the width of the right-hand column */
function useFitZoom(ref) {
  const [zoom, setZoom] = useState<any>(0.6);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fit = () => setZoom(Math.min(1, Math.max(0.35, (el.clientWidth - 2) / SHEET_W)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return zoom;
}

export default function PayslipGenerator() {
  const nav = useNavigate();
  const { id } = useParams();
  const prefill = (useLocation().state as any)?.prefill; // e.g. from Attendance → Payroll Setup
  const saved = useStore(payslipStore);
  const existing = id ? saved.find((p) => p.id === id) : null;
  const [type, setType] = useState<any>(existing?.type || "with");
  const [form, setForm] = useState<any>(existing ? { ...BLANK, ...existing.form } : { ...BLANK, ...(prefill || {}) });
  const [errors, setErrors] = useState<any>({});
  const prevRef = useRef<any>(null);
  const zoom = useFitZoom(prevRef);

  if (id && !existing) {
    return <div className="zpage"><div className="zcard ps-empty">Payslip not found. <button className="zbtn" onClick={() => nav("/payslips")}>Back to Payslips</button></div></div>;
  }

  const set = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: undefined })); };
  const calc = calcPayslip(form, type);

  const validate = () => {
    const e: any = {};
    if (!form.name.trim()) e.name = "Employee name is required";
    if (!form.month) e.month = "Salary month is required";
    if (form.totalDays !== "" && num(form.absentDays) > num(form.totalDays)) e.absentDays = "Absent days are more than total days";
    if (calc.net < 0) e.basic = "Deductions are more than earnings";
    const key = (f) => `${f.name.trim().toLowerCase()}|${f.month}`;
    if (saved.some((p) => p.id !== existing?.id && p.type === type && key(p.form) === key(form))) e.month = "A payslip already exists for this employee and month";
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) { document.querySelector(".vf-err")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const body = { ...form, name: form.name.trim() };
    if (existing) {
      payslipStore.set((l) => l.map((p) => (p.id === existing.id ? { ...p, type, form: body } : p)));
    } else {
      const ym = form.month.replace("-", "");
      const n = saved.filter((p) => p.id.startsWith(`PS-${ym}-`)).length + 1;
      payslipStore.set((l) => [...l, { id: `PS-${ym}-${String(n).padStart(3, "0")}`, type, form: body, createdAt: new Date().toISOString() }]);
    }
    nav("/payslips", { state: { toast: existing ? "Payslip updated successfully" : "Payslip saved successfully" } });
  };

  const print = () => {
    if (!form.name.trim() || !form.month) { setErrors(validate()); setTimeout(() => document.querySelector(".vf-err")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0); return; }
    window.print();
  };

  const visible = (f) => showsField(f, type);

  /* staff are not drivers – swap the default designation when the type changes */
  const changeType = (t) => {
    setType(t);
    setForm((p) => {
      if (t === "staff" && p.designation === "Driver") return { ...p, designation: "" };
      if (t !== "staff" && p.designation === "") return { ...p, designation: "Driver" };
      return p;
    });
  };
  const input = (f) => {
    const auto = f.k === "payableDays" ? calc.payableAuto : f.k === "lop" ? String(calc.lopAuto) : "";
    const value = f.auto && form[f.k] === "" ? auto : form[f.k];
    const req = f.k === "name" || f.k === "month";
    return (
      <div className={`zf ${errors[f.k] ? "vf-err" : ""}`} key={`${f.k}-${[].concat(f.only || "all").join("-")}`}>
        <label htmlFor={`ps_${f.k}`}>{f.l}{req && <span className="zreq">*</span>}</label>
        <input
          id={`ps_${f.k}`} type={f.type || "text"} value={value} min={f.type === "number" ? 0 : undefined}
          step={f.type === "number" ? "any" : undefined}
          placeholder={f.type ? undefined : `Enter ${f.l.replace(/\s*\(.*?\)/g, "").toLowerCase()}`}
          onChange={(e) => set(f.k, f.upper ? e.target.value.toUpperCase() : e.target.value)} />
        {f.auto && <small className="vf-hint">Calculated automatically – type a value to override</small>}
        {errors[f.k] && <small className="zerr">{errors[f.k]}</small>}
      </div>
    );
  };

  return (
    <div className="zpage vf ps">
      <div className="zhead no-print">
        <p>{existing ? `Editing payslip ${existing.id}` : "Fill in the form – the payslip updates on the right as you type."}</p>
        <button type="button" className="zbtn ghost" onClick={() => nav("/payslips")}><List size={15} /> Manage Payslips</button>
      </div>

      <div className="ps-split">
        <form className="ps-left no-print" onSubmit={submit} noValidate>
          <div className="zcard ps-pick">
            <div className="zf">
              <label htmlFor="ps_type">Payslip Type</label>
              <select id="ps_type" value={type} onChange={(e) => changeType(e.target.value)}>
                {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </div>
          </div>

          {SECTIONS.map((s) => (
            <section className="vf-sec" key={typeof s.title === "string" ? s.title : s.title.with}>
              <h3>{typeof s.title === "string" ? s.title : s.title[type]}</h3>
              <div className="vf-grid">{s.fields.filter(visible).map(input)}</div>
            </section>
          ))}

          <div className="ps-actions">
            <button type="submit" className="zbtn"><Save size={15} /> {existing ? "Update Payslip" : "Save Payslip"}</button>
            <button type="button" className="zbtn ghost" onClick={print}><Printer size={15} /> Generate PDF</button>
            {!existing && <button type="button" className="zbtn ghost" onClick={() => { setForm(BLANK); setErrors({}); }}><RotateCcw size={15} /> Clear</button>}
          </div>
        </form>

        <div className="ps-right" ref={prevRef}>
          <p className="ps-sub no-print">Payslip preview</p>
          <div className="ps-zoom" style={{ zoom }}>
            <PayslipSheet form={form} type={type} />
          </div>
        </div>
      </div>
    </div>
  );
}