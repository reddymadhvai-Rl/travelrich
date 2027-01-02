import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import ConfirmDialog from "../admin/components/Modal/ConfirmDialog";
import DateField from "./DateField";
import { localToday } from "../utils/helpers";
import { usePagination } from "./Pagination";
import { toast } from "./Toast";
import { apiError } from "../redux/api/masterApi";
import { fuelLogsApi, FUEL_FIELDS } from "../redux/api/vehicleSectionApi";
import { showDate } from "../redux/stores/vehicleStore";

/* [field, label, input type, required] */
const INPUTS: [string, string, string, boolean][] = [
  ["fuelDate", "Fuel Top-up Date", "date", true],
  ["fuelLitres", "Fuel in Litres", "number", true],
  ["fuelRate", "Fuel Rate that Day (₹/litre)", "number", true],
  ["odometerKm", "Odometer Reading (km)", "number", true],
  ["mileage", "Mileage / KMPL", "number", true],
  ["adBlueDate", "AdBlue (DEF) Top-up Date", "date", false],
  ["adBlueLitres", "AdBlue in Litres", "number", false],
  ["adBlueRate", "AdBlue Rate that Day (₹/litre)", "number", false],
];
const BLANK = Object.fromEntries(FUEL_FIELDS.map((k) => [k, ""]));

/* Fuel tab: list of fuel entries with add / edit / delete. `readOnly` shows the list only. */
export default function FuelLogs({ vehicleId, readOnly = false, onDone }: { vehicleId: string; readOnly?: boolean; onDone?: () => void }) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState<any>(BLANK);
  const [editId, setEditId] = useState<any>(null);
  const [errors, setErrors] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<any>(null);
  const { rows: pageRows, pager } = usePagination(rows);

  const load = useCallback(async () => {
    setLoadError("");
    try { setRows(await fuelLogsApi.list(vehicleId)); }
    catch (e) { setLoadError(apiError(e, "Could not load the fuel entries")); }
    finally { setLoading(false); }
  }, [vehicleId]);
  useEffect(() => { load(); }, [load]);

  const reset = () => { setForm(BLANK); setEditId(null); setErrors({}); };

  const edit = async (row) => {
    try {
      const r = await fuelLogsApi.getById(vehicleId, row.id);
      setForm(Object.fromEntries(FUEL_FIELDS.map((k) => [k, String(r[k] ?? "").slice(0, k.endsWith("Date") ? 10 : undefined)])));
      setEditId(row.id);
      setErrors({});
    } catch (e) { toast.error(apiError(e, "Could not load the fuel entry")); }
  };

  const change = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: undefined })); };

  /* done = the final Submit: saves a filled-in entry (if any), then leaves the form */
  const submit = async (ev, done = false) => {
    ev.preventDefault();
    if (done && editId === null && FUEL_FIELDS.every((k) => !String(form[k]).trim())) { onDone?.(); return; }
    const e: any = {};
    INPUTS.forEach(([k, label, type, required]) => {
      if (required && !String(form[k]).trim()) e[k] = `${label.replace(/\s*\(.*?\)/g, "")} is required`;
      else if (type === "number" && form[k] !== "" && Number(form[k]) < 0) e[k] = "Must be 0 or more";
    });
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const res = editId === null ? await fuelLogsApi.create(vehicleId, form) : await fuelLogsApi.update(vehicleId, editId, form);
      toast.success(res?.message || "Fuel entry saved");
      reset();
      if (done) { onDone?.(); return; }
      await load();
    } catch (err) {
      toast.error(apiError(err, "Could not save the fuel entry"));
    } finally {
      setSaving(false);
    }
  };

  const remove = (row) => setConfirm({
    tone: "danger", title: "Delete fuel entry?", message: `The entry dated ${showDate(row.fuelDate?.slice(0, 10))} will be permanently removed.`,
    confirmLabel: "Yes, delete",
    run: async () => {
      try {
        const res = await fuelLogsApi.remove(vehicleId, row.id);
        toast.success(res?.message || "Fuel entry deleted");
        if (editId === row.id) reset();
        await load();
      } catch (e) { toast.error(apiError(e, "Could not delete the fuel entry")); }
    },
  });

  const day = (d) => (d ? showDate(String(d).slice(0, 10)) : "—");

  return (
    <>
      {!readOnly && (
        <form onSubmit={submit} noValidate>
          <section className="vf-sec">
            <div className="vf-grid">
              {INPUTS.map(([k, label, type, required]) => (
                <div key={k} className={`zf ${errors[k] ? "vf-err" : ""}`}>
                  <label htmlFor={`f_${k}`}>{label}{required && <span className="zreq">*</span>}</label>
                  {type === "date" ? (
                    <DateField id={`f_${k}`} value={form[k]} max={localToday()} onChange={(v) => change(k, v)} />
                  ) : (
                    <input id={`f_${k}`} type="number" min={0} step="0.01" value={form[k]} onChange={(e) => change(k, e.target.value)} />
                  )}
                  {errors[k] && <small className="zerr">{errors[k]}</small>}
                </div>
              ))}
            </div>
          </section>
          <div className="vf-actions">
            <button className="zbtn" type="submit" disabled={saving}>{saving ? "Saving…" : editId === null ? "Save Fuel Entry" : "Update Fuel Entry"}</button>
            {onDone && <button className="zbtn" type="button" disabled={saving} onClick={(e) => submit(e, true)}>Submit</button>}
            {editId !== null && <button className="zbtn ghost" type="button" onClick={reset}>Cancel Edit</button>}
          </div>
        </form>
      )}

      <div className="zcard">
        {loadError && <div className="vf-empty">{loadError} <button type="button" className="zbtn" onClick={load}>Retry</button></div>}
        <div className="zscroll">
          <table className="ztable mcards">
            <thead>
              <tr>
                <th>Date</th><th>Litres</th><th>Rate (₹)</th><th>Odometer (km)</th><th>KMPL</th>
                <th>AdBlue Date</th><th>AdBlue Litres</th><th>AdBlue Rate (₹)</th>
                {!readOnly && <th className="actcol">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  <td data-label="Date" className="prim">{day(r.fuelDate)}</td>
                  <td data-label="Litres">{r.fuelLitres}</td>
                  <td data-label="Rate">{r.fuelRate}</td>
                  <td data-label="Odometer">{r.odometerKm}</td>
                  <td data-label="KMPL">{r.mileage}</td>
                  <td data-label="AdBlue Date">{day(r.adBlueDate)}</td>
                  <td data-label="AdBlue Litres">{r.adBlueLitres ?? "—"}</td>
                  <td data-label="AdBlue Rate">{r.adBlueRate ?? "—"}</td>
                  {!readOnly && (
                    <td className="actcol" data-label="Actions">
                      <span className="zacts">
                        <button type="button" onClick={() => edit(r)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
                        <button type="button" className="del" onClick={() => remove(r)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
                      </span>
                    </td>
                  )}
                </tr>
              ))}
              {!rows.length && <tr><td className="zempty" colSpan={readOnly ? 8 : 9}>{loading ? "Loading…" : "No fuel entries"}</td></tr>}
            </tbody>
          </table>
        </div>
        {pager}
      </div>
      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
