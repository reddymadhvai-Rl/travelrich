import { byId } from "../../utils/helpers";
import { useEffect, useState } from "react";
import { Search, Plus, Pencil, Trash2, Eye, X, RefreshCw } from "lucide-react";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  getAllVehicleChecklists, getVehicleChecklistOptions, getVehicleChecklistById, createVehicleChecklist,
  updateVehicleChecklist, toggleVehicleChecklistStatus, deleteVehicleChecklist,
} from "../../redux/slices/master/vehicleChecklistSlice";
import { toast } from "../../components/Toast";
import ChecklistHistory from "../components/ChecklistHistory";

const TABS = ["All Checklists", "Active", "In-active", "Submissions"];
const NEW = { title: "", roleType: "", frequency: "", checklistTime: "", responseTypeIds: [""], remarks: "", status: 1, items: [{ title: "" }] };

export default function VehicleChecklistPage() {
  const types = useMasterRows("responseTypes"); // from Master Data > Response Types
  const dispatch = useAppDispatch();
  const { items: rows, options, loaded, error: loadError } = useAppSelector((st) => st.vehicleChecklists);
  const loading = !loaded && !loadError;
  const [tab, setTab] = useState(0);
  const [q, setQ] = useState("");
  const [form, setForm] = useState<any>(null); // record being added / edited
  const [viewing, setViewing] = useState<any>(null);
  const [toDelete, setToDelete] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  /* runs one API action at a time and shows its error */
  const run = async (fn, fallback) => {
    setBusy(true);
    try { await fn(); }
    catch (e) { toast.error(typeof e === "string" ? e : fallback); }
    finally { setBusy(false); }
  };
  const reload = () => { dispatch(getAllVehicleChecklists()).unwrap().catch((m) => toast.error(m)); };
  useEffect(() => {
    reload();
    dispatch(getVehicleChecklistOptions()).unwrap().catch((m) => toast.error(m));
  }, []);

  const byTab = (r, i) => i === 0 || Number(r.status) === (i === 1 ? 1 : 0);
  const filtered = rows.filter((r) => byTab(r, tab) &&
    [r.title, r.roleTypeLabel, r.frequencyLabel, r.checklistTimeLabel, r.remarks].join(" ").toLowerCase().includes(q.trim().toLowerCase()));

  const edit = (r) => run(async () => setForm(await dispatch(getVehicleChecklistById(r.id)).unwrap()), "Could not load checklist");
  const view = (r) => run(async () => setViewing(await dispatch(getVehicleChecklistById(r.id)).unwrap()), "Could not load checklist");
  const toggle = (r) => run(async () => {
    await dispatch(toggleVehicleChecklistStatus(r.id)).unwrap();
  }, "Could not change status");
  const remove = () => run(async () => {
    const res = await dispatch(deleteVehicleChecklist(toDelete.id)).unwrap();
    toast.success(res.message);
    setToDelete(null);
  }, "Could not delete");

  return (
    <div className="vc-page">
      <style>{CSS}</style>
      <div className="vc-top">
        <div><h4>Vehicle Checklist</h4><p>Manage inspection checklists and view submissions</p></div>
        <button className="vc-btn-primary" onClick={() => setForm(NEW)}><Plus size={16} /> Add Checklist</button>
      </div>

      <div className="vc-panel">
        <div className="vc-tabs">
          {TABS.map((t, i) => (
            <button key={t} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
              {t} {i < 3 && <span className="vc-count">({rows.filter((r) => byTab(r, i)).length})</span>}
            </button>
          ))}
        </div>

        {tab === 3 ? <ChecklistHistory /> : (
          <>
            <div className="vc-toolbar">
              <div className="vc-search">
                <Search size={16} />
                <input className="vc-tb-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search checklist" />
              </div>
              <button className="vc-tb-refresh" onClick={reload} title="Refresh"><RefreshCw size={16} /></button>
            </div>
            <div className="vc-table-wrap">
              <table className="vc-table">
                <thead><tr>{["SL No", "Title", "Role", "Frequency", "Checklist Time", "Items", "Responses", "Remarks", "Status", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {!filtered.length && <tr><td colSpan={10} className="vc-empty">{loading ? "Loading..." : "No checklists found"}</td></tr>}
                  {[...filtered].sort(byId).map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td><td><b>{r.title}</b></td><td>{r.roleTypeLabel}</td><td>{r.frequencyLabel}</td>
                      <td>{r.checklistTimeLabel}</td><td>{r.itemCount}</td><td>{r.responseCount}</td><td>{r.remarks || "-"}</td>
                      <td>
                        <button className={`vc-status ${Number(r.status) === 1 ? "act" : "inact"}`} disabled={busy} onClick={() => toggle(r)} title="Click to change status">
                          {Number(r.status) === 1 ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td>
                        <div className="vc-row-actions">
                          <button title="View" disabled={busy} onClick={() => view(r)}><Eye size={15} /></button>
                          <button title="Edit" disabled={busy} onClick={() => edit(r)}><Pencil size={15} /></button>
                          <button title="Delete" className="del" onClick={() => setToDelete(r)}><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {form && <ChecklistDrawer initial={form} options={options} types={types} onClose={() => setForm(null)} onSaved={() => setForm(null)} />}

      {viewing && (
        <div className="vc-overlay" onClick={() => setViewing(null)}>
          <div className="vc-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="vc-drawer-head">
              <h5>{viewing.title}</h5>
              <button className="vc-x" onClick={() => setViewing(null)}><X size={18} /></button>
            </div>
            <div className="vc-drawer-body">
              {[["Role", viewing.roleTypeLabel], ["Frequency", viewing.frequencyLabel], ["Checklist Time", viewing.checklistTimeLabel],
              ["Status", Number(viewing.status) === 1 ? "Active" : "Inactive"], ["Response Count", viewing.responseCount],
              ["Response Types", (viewing.responseTypes || []).map((t) => t.name).join(", ")], ["Remarks", viewing.remarks]].map(([label, value]) => (
                <div className="vc-card-head" key={label}><b>{label}</b><span>{value || "-"}</span></div>
              ))}
              <div className="vc-card">
                <div className="vc-card-head"><b>Items ({viewing.items.length})</b></div>
                {viewing.items.map((it, i) => <div key={it.id}>{i + 1}. {it.title}</div>)}
              </div>
            </div>
            <div className="vc-drawer-foot">
              <button className="vc-btn-ghost" onClick={() => setViewing(null)}>Close</button>
              <button className="vc-btn-primary" onClick={() => { setForm(viewing); setViewing(null); }}><Pencil size={15} /> Edit</button>
            </div>
          </div>
        </div>
      )}

      {toDelete && (
        <div className="vc-overlay" onClick={() => setToDelete(null)}>
          <div className="vc-confirm" onClick={(e) => e.stopPropagation()}>
            <h5>Delete checklist?</h5>
            <p>"{toDelete.title}" will be removed.</p>
            <div className="vc-confirm-actions">
              <button className="vc-btn-ghost" onClick={() => setToDelete(null)}>Cancel</button>
              <button className="vc-btn-danger" disabled={busy} onClick={remove}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChecklistDrawer({ initial, options, types, onClose, onSaved }) {
  const dispatch = useAppDispatch();
  const [d, setD] = useState<any>({ ...initial, remarks: initial.remarks || "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setD((p) => ({ ...p, [k]: v }));
  const setItem = (n, title) => set("items", d.items.map((it, i) => (i === n ? { ...it, title } : it)));

  /* keep selected types visible even if they are now inactive in the master */
  const choices = [...types.map((t) => ({ id: t.id, name: t.title })),
  ...(initial.responseTypes || []).filter((x) => !types.some((t) => t.id === x.id))];
  /* Response Count decides how many dropdowns are shown; earlier selections are kept */
  const [count, setCount] = useState(String(initial.responseTypeIds.length || 1));
  const onCount = (value) => {
    const n = Math.min(parseInt(value, 10) || 0, 20);
    setCount(value === "" ? "" : String(n));
    if (n > 0) setD((p) => ({ ...p, responseTypeIds: Array.from({ length: n }, (_, k) => p.responseTypeIds[k] ?? "") }));
  };
  const setType = (k, v) => set("responseTypeIds", d.responseTypeIds.map((x, i) => (i === k ? (v ? Number(v) : "") : x)));

  const submit = async (ev) => {
    ev.preventDefault();
    const names = d.items.map((i) => i.title.trim());
    const msg = d.title.trim().length < 2 ? "Enter a title"
      : [d.roleType, d.frequency, d.checklistTime].some((v) => v === "") ? "Select role, frequency and checklist time"
        : !(Number(count) >= 1) ? "Enter a response count of 1 or more"
          : d.responseTypeIds.some((v) => !v) ? "Select every response type"
            : new Set(d.responseTypeIds).size !== d.responseTypeIds.length ? "Response types must be different"
              : names.some((n) => !n) ? "Fill in every checklist item" : "";
    setError(msg);
    if (msg) return;
    setSaving(true);
    try {
      const res = d.id ? await dispatch(updateVehicleChecklist({ id: d.id, form: d })).unwrap() : await dispatch(createVehicleChecklist(d)).unwrap();
      toast.success(res.message);
      onSaved();
    } catch (e) {
      setError(typeof e === "string" ? e : "Could not save");
      setSaving(false);
    }
  };

  const select = (key, label, list) => (
    <div className="vc-field">
      <label>{label} <span>*</span></label>
      <select value={d[key]} onChange={(e) => set(key, e.target.value)}>
        <option value="">Select</option>
        {list.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );

  return (
    <div className="vc-overlay" onClick={onClose}>
      <form className="vc-drawer" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate>
        <div className="vc-drawer-head">
          <h5>{d.id ? "Edit Checklist" : "New Checklist"}</h5>
          <button type="button" className="vc-x" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="vc-drawer-body">
          <div className="vc-field"><label>Title <span>*</span></label><input value={d.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Tyres condition" /></div>
          <div className="vc-row2">{select("roleType", "Role", options.roleTypes)}{select("frequency", "Frequency", options.frequencies)}</div>
          <div className="vc-row2">{select("checklistTime", "Checklist Time", options.checklistTimes)}{select("status", "Status", options.statuses)}</div>
          <div className="vc-field">
            <label>Response Count <span>*</span></label>
            <input type="number" min="1" max="20" value={count} onChange={(e) => onCount(e.target.value)} placeholder="e.g. 2" />
          </div>
          {d.responseTypeIds.map((value, k) => (
            <div className="vc-field" key={k}>
              <label>Response Type {k + 1} <span>*</span></label>
              <select value={value} onChange={(e) => setType(k, e.target.value)}>
                <option value="">Select response type</option>
                {choices.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.id !== value && d.responseTypeIds.includes(c.id)}>{c.name}</option>
                ))}
              </select>
            </div>
          ))}
          {d.items.map((it, i) => (
            <div className="vc-field" key={it.id || `new-${i}`}>
              <label>Item {i + 1} <span>*</span></label>
              <div className="vc-inline">
                <input value={it.title} onChange={(e) => setItem(i, e.target.value)} placeholder="e.g. Left front tyre" />
                {d.items.length > 1 && <button type="button" className="vc-icon-btn" title="Remove" onClick={() => set("items", d.items.filter((_, n) => n !== i))}><Trash2 size={15} /></button>}
              </div>
            </div>
          ))}
          <div className="vc-field"><button type="button" className="vc-add" onClick={() => set("items", [...d.items, { title: "" }])}><Plus size={16} /> Add item</button></div>
          <div className="vc-field"><label>Remarks</label><input value={d.remarks} maxLength={100} onChange={(e) => set("remarks", e.target.value)} placeholder="Optional" /></div>
          {error && <small className="vc-err" role="alert">{error}</small>}
        </div>
        <div className="vc-drawer-foot">
          <button type="button" className="vc-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="vc-btn-primary" disabled={saving}>{saving ? "Saving..." : d.id ? "Update" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}

/* ================================================================== */
/* STYLES (embedded so this stays a single file)                       */
/* ================================================================== */
const CSS = `
.vc-page{padding:20px}
.vc-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
.vc-top h4{margin:0;font-weight:700}.vc-top p{margin:2px 0 0;color:#6b7280;font-size:13px}

.vc-btn-primary{display:inline-flex;align-items:center;gap:6px;background:#0f2557;color:#fff;border:0;padding:9px 18px;border-radius:8px;font-weight:600;cursor:pointer}
.vc-btn-primary:disabled{opacity:.6;cursor:not-allowed}
.vc-btn-ghost{background:#fff;border:1px solid #d1d5db;padding:9px 18px;border-radius:8px;cursor:pointer}
.vc-btn-danger{background:#dc2626;color:#fff;border:0;padding:9px 18px;border-radius:8px;cursor:pointer}

.vc-panel{background:#fff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden}
.vc-tabs{display:flex;gap:6px;border-bottom:1px solid #e5e7eb;padding:0 12px;overflow-x:auto}
.vc-tabs button{display:flex;align-items:center;gap:7px;background:none;border:0;padding:16px 14px 13px;color:#1f2937;font-weight:600;font-size:15px;border-bottom:2px solid transparent;cursor:pointer;white-space:nowrap}
.vc-tabs button.on{color:#2f5fb3;border-bottom-color:#ea6a1a}
.vc-count{color:#6b7280;font-weight:500}
.vc-tabs button.on .vc-count{color:#2f5fb3}

.vc-toolbar{display:flex;justify-content:flex-end;align-items:center;gap:8px;padding:12px;border-bottom:1px solid #e5e7eb;flex-wrap:wrap}
.vc-tb-input,.vc-tb-select{height:38px;border:1px solid #d6dbe6;border-radius:6px;padding:0 12px;font-size:14px;color:#0f2557;background:#fff;min-width:0}
.vc-search{position:relative}.vc-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#6b7280;pointer-events:none}.vc-search .vc-tb-input{padding-left:36px}
.vc-tb-input{width:250px}.vc-tb-select{width:208px}
.vc-tb-input:focus,.vc-tb-select:focus{outline:0;border-color:#2f5fb3}
.vc-tb-search,.vc-tb-refresh{height:38px;width:60px;border:0;border-radius:6px;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.vc-tb-search{background:#0f2557}.vc-tb-refresh{background:#14a38b}

.vc-table-wrap{overflow-x:auto}
.vc-table{width:100%;border-collapse:collapse;font-size:14px}
.vc-table th{background:#f9fafb;text-align:left;padding:12px;font-size:12px;text-transform:uppercase;letter-spacing:.03em;color:#6b7280;white-space:nowrap}
.vc-table th svg{vertical-align:-2px;margin-right:4px}
.vc-table td{padding:12px;border-top:1px solid #f1f5f9;vertical-align:middle}
.vc-empty{text-align:center;color:#9ca3af;padding:30px!important}
.vc-chip{display:inline-block;background:#eff6ff;color:#1d4ed8;font-size:12px;padding:2px 9px;border-radius:12px;margin:0 4px 4px 0}

.vc-status{border:0;padding:4px 14px;border-radius:6px;font-size:12px;font-weight:600;color:#fff;cursor:pointer}
.vc-status.act{background:#16a34a}.vc-status.inact{background:#dc2626}
.vc-row-actions{display:flex;gap:6px}
.vc-row-actions button{border:0;background:#eff6ff;color:#2563eb;padding:6px;border-radius:8px;cursor:pointer}
.vc-row-actions button.del{background:#fee2e2;color:#dc2626}

.vc-overlay{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:1050;display:flex;justify-content:flex-end}
.vc-drawer{width:480px;max-width:100%;height:100%;background:#fff;display:flex;flex-direction:column;box-shadow:-8px 0 30px rgba(0,0,0,.15);animation:vcIn .22s ease}
@keyframes vcIn{from{transform:translateX(100%)}to{transform:none}}
.vc-drawer-head{display:flex;justify-content:space-between;align-items:center;padding:16px 20px;border-bottom:1px solid #e5e7eb}
.vc-drawer-head h5{margin:0;font-weight:700}
.vc-x{border:0;background:none;cursor:pointer;color:#6b7280}
.vc-drawer-body{flex:1;overflow-y:auto;padding:20px}
.vc-drawer-foot{display:flex;justify-content:flex-end;gap:10px;padding:14px 20px;border-top:1px solid #e5e7eb}

.vc-field{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
.vc-field label{font-size:13px;font-weight:600}
.vc-field label span,.vc-err{color:#dc2626}
.vc-err{font-size:12px}
.vc-field input,.vc-field select{padding:10px 12px;border:1px solid #d1d5db;border-radius:8px;font-size:14px;background:#fff}
.vc-field input:focus,.vc-field select:focus{outline:0;border-color:#2563eb;box-shadow:0 0 0 3px #dbeafe}

.vc-row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.vc-inline{display:flex;gap:8px;align-items:stretch}.vc-inline input{flex:1;min-width:0}
.vc-add-inline{display:inline-flex;align-items:center;gap:4px;border:1px dashed #2563eb;color:#2563eb;background:#eff6ff;padding:0 14px;border-radius:8px;cursor:pointer;font-weight:600;white-space:nowrap}
.vc-card{border:1px solid #e5e7eb;border-radius:12px;padding:14px;margin-bottom:14px;background:#f9fafb}
.vc-card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.vc-icon-btn{border:0;background:#fee2e2;color:#dc2626;padding:6px;border-radius:8px;cursor:pointer}
.vc-add{display:flex;align-items:center;gap:6px;border:1px dashed #2563eb;color:#2563eb;background:#eff6ff;padding:10px 14px;border-radius:8px;cursor:pointer;width:100%;justify-content:center}

.vc-confirm{margin:auto;background:#fff;border-radius:12px;padding:22px;width:360px;max-width:90%}
.vc-confirm h5{margin:0 0 6px}.vc-confirm p{color:#6b7280;font-size:14px}
.vc-confirm-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:14px}
`;