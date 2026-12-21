import { useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck, ListChecks, FileText, Activity, Hash, MessageSquare, Layers,
  Search, Plus, Pencil, Trash2, X, RefreshCw, Users,
} from "lucide-react";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { vText, vMaxLen, vInt } from "../../common/validation";

/* ================================================================== */
/* Vehicle Checklist - manage page + add/edit drawer in ONE file       */
/* (Drivers menu). Styles are embedded at the bottom of this file.     */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/* API layer: replace the bodies with your real /admin/vehicleChecklists calls */
/* ------------------------------------------------------------------ */
let _seed = [];
const fetchItems = async () => _seed;                       // TODO: GET    /admin/vehicleChecklists
const saveItems = async (rows) => {                         // TODO: POST (new) / PUT (edit)
  rows.forEach((r) => {
    const i = _seed.findIndex((x) => x.id === r.id);
    if (i >= 0) _seed[i] = r; else _seed.push(r);
  });
  return rows;
};
const removeItem = async (id) => { _seed = _seed.filter((x) => x.id !== id); }; // TODO: DELETE /admin/vehicleChecklists/:id

/* ------------------------------------------------------------------ */
const USER_TYPES = ["Driver", "Supervisor", "Both"];
const TRIP_STATUSES = ["Before Start Trip", "While Driving", "After Trip"];
const DAILY_STATUSES = [
  "Every Day", "Only Sunday", "Only Monday", "Only Tuesday",
  "Only Wednesday", "Only Thursday", "Only Friday", "Only Saturday",
];

const TABS = [
  { label: "All Items", icon: ListChecks, test: () => true },
  { label: "Active", icon: ClipboardCheck, test: (r) => r.status === "Active" },
  { label: "In-active", icon: Layers, test: (r) => r.status === "Inactive" },
];

/* ================================================================== */
/* MANAGE PAGE                                                         */
/* ================================================================== */
export default function VehicleChecklistPage() {
  const types = useMasterRows("responseTypes").map((t) => t.title); // from Master Data > Response Types

  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState(0);
  const EMPTY = { q: "", particulars: "", status: "" };
  const [draft, setDraft] = useState(EMPTY);     // what is typed / selected
  const [applied, setApplied] = useState(EMPTY); // used after clicking Search
  const [drawer, setDrawer] = useState(null);   // null | { mode: "add" | "edit", row? }
  const [toDelete, setToDelete] = useState(null);

  const reload = async () => setRows([...(await fetchItems())]);
  useEffect(() => { reload(); }, []);

  const particularsList = useMemo(
    () => [...new Set(rows.map((r) => r.particulars))].filter(Boolean).sort(),
    [rows]
  );

  const filtered = useMemo(() => {
    const s = applied.q.trim().toLowerCase();
    return rows
      .filter(TABS[tab].test)
      .filter((r) => !applied.particulars || r.particulars === applied.particulars)
      .filter((r) => !applied.status || r.status === applied.status)
      .filter((r) =>
        !s || [r.userType, r.particulars, r.details, r.tripStatus, r.dailyStatus, r.remarks, (r.responseTypes || []).join(" ")]
          .some((v) => String(v || "").toLowerCase().includes(s))
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [rows, tab, applied]);

  const doSearch = () => setApplied(draft);
  const doReset = () => { setDraft(EMPTY); setApplied(EMPTY); };

  const toggleStatus = async (r) => {
    await saveItems([{ ...r, status: r.status === "Active" ? "Inactive" : "Active" }]);
    reload();
  };

  const confirmDelete = async () => {
    await removeItem(toDelete.id);
    setToDelete(null);
    reload();
  };

  return (
    <div className="vc-page">
      <style>{CSS}</style>

      {/* Header */}
      <div className="vc-top">
        <div>
          <h4>Vehicle Checklist</h4>
          <p>Add and manage vehicle inspection checklist items</p>
        </div>
        <button className="vc-btn-primary" onClick={() => setDrawer({ mode: "add" })}>
          <Plus size={16} /> Add Checklist Item
        </button>
      </div>

      <div className="vc-panel">
        {/* Tabs */}
        <div className="vc-tabs">
          {TABS.map((t, i) => {
            const Icon = t.icon;
            return (
              <button key={t.label} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
                <Icon size={17} /> {t.label}
                <span className="vc-count">({rows.filter(t.test).length})</span>
              </button>
            );
          })}
        </div>

        {/* Toolbar: search + selects + Search + Refresh */}
        <div className="vc-toolbar">
          <input
            className="vc-tb-input"
            value={draft.q}
            onChange={(e) => setDraft({ ...draft, q: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && doSearch()}
            placeholder="Search checklist"
          />
          <select className="vc-tb-select" value={draft.particulars} onChange={(e) => setDraft({ ...draft, particulars: e.target.value })}>
            <option value="">Select Particulars</option>
            {particularsList.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="vc-tb-select" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
            <option value="">Select Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="vc-tb-search" onClick={doSearch} title="Search"><Search size={16} /></button>
          <button className="vc-tb-refresh" onClick={() => { doReset(); reload(); }} title="Refresh"><RefreshCw size={16} /></button>
        </div>

        {/* Table */}
        <div className="vc-table-wrap">
          <table className="vc-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th><Users size={14} /> Role</th>
                <th><ClipboardCheck size={14} /> Particulars</th>
                <th><FileText size={14} /> Details</th>
                <th><ListChecks size={14} /> Response Types</th>
                <th><Activity size={14} /> Trip Status</th>
                <th><Layers size={14} /> Daily Status</th>
                <th><MessageSquare size={14} /> Remarks</th>
                <th><Hash size={14} /> Order</th>
                <th><Activity size={14} /> Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={11} className="vc-empty">No checklist items found</td></tr>
              )}
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.userType || "-"}</td>
                  <td><b>{r.particulars}</b></td>
                  <td>{r.details}</td>
                  <td>
                    {(r.responseTypes || []).map((t, i) => (
                      <span className="vc-chip" key={i}>{t}</span>
                    ))}
                  </td>
                  <td>{r.tripStatus || "-"}</td>
                  <td>{r.dailyStatus || "-"}</td>
                  <td>{r.remarks || "-"}</td>
                  <td>{r.displayOrder}</td>
                  <td>
                    <button
                      className={`vc-status ${r.status === "Active" ? "act" : "inact"}`}
                      onClick={() => toggleStatus(r)}
                      title="Click to change status"
                    >
                      {r.status}
                    </button>
                  </td>
                  <td>
                    <div className="vc-row-actions">
                      <button title="Edit" onClick={() => setDrawer({ mode: "edit", row: r })}><Pencil size={15} /></button>
                      <button title="Delete" className="del" onClick={() => setToDelete(r)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit drawer */}
      {drawer && (
        <ChecklistDrawer
          mode={drawer.mode}
          row={drawer.row}
          types={types}
          allRows={rows}
          onClose={() => setDrawer(null)}
          onSaved={() => { setDrawer(null); reload(); }}
        />
      )}

      {/* Delete confirm */}
      {toDelete && (
        <div className="vc-overlay" onClick={() => setToDelete(null)}>
          <div className="vc-confirm" onClick={(e) => e.stopPropagation()}>
            <h5>Delete checklist item?</h5>
            <p>"{toDelete.details}" will be removed permanently.</p>
            <div className="vc-confirm-actions">
              <button className="vc-btn-ghost" onClick={() => setToDelete(null)}>Cancel</button>
              <button className="vc-btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* ADD / EDIT FORM (right-side drawer)                                 */
/* Only "Checklist Details" repeats. Number + Response Types are single */
/* and shared by every checklist detail added.                         */
/* ================================================================== */
function ChecklistDrawer({ mode, row, types, allRows, onClose, onSaved }) {
  const editing = mode === "edit";

  const [userType, setUserType] = useState(editing ? row.userType || "" : "");
  const [particulars, setParticulars] = useState(editing ? row.particulars : "");
  const [detailsList, setDetailsList] = useState(editing ? [row.details] : [""]);
  const [count, setCount] = useState(editing ? String((row.responseTypes || []).length || 1) : "1");
  const [responseTypes, setResponseTypes] = useState(editing ? ((row.responseTypes || []).length ? row.responseTypes : [""]) : [""]);
  const [tripStatus, setTripStatus] = useState(editing ? row.tripStatus || "" : "");
  const [dailyStatus, setDailyStatus] = useState(editing ? row.dailyStatus || "" : "");
  const [remarks, setRemarks] = useState(editing ? row.remarks || "" : "");
  const [status, setStatus] = useState(editing ? row.status : "Active");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Checklist Details (the only repeating field)
  const setDetail = (i, v) => setDetailsList((p) => p.map((d, idx) => (idx === i ? v : d)));
  const addDetail = () => setDetailsList((p) => [...p, ""]);
  const removeDetail = (i) => setDetailsList((p) => (p.length === 1 ? p : p.filter((_, idx) => idx !== i)));

  // Number entered -> that many Response Type dropdowns (existing selections kept)
  const onCountChange = (value) => {
    const n = Math.max(0, Math.min(20, parseInt(value, 10) || 0));
    setCount(value === "" ? "" : String(n));
    setResponseTypes((prev) => Array.from({ length: n }, (_, k) => prev[k] || ""));
  };
  const setResponseType = (k, v) => setResponseTypes((p) => p.map((r, j) => (j === k ? v : r)));

  const validate = () => {
    const e = {};
    if (!userType) e.userType = "Select a user type";
    const pErr = vText(particulars, "Particulars", { min: 2, max: 60 });
    if (pErr) e.particulars = pErr;

    const seen = new Set();
    const existing = allRows
      .filter((x) => !editing || x.id !== row.id)
      .filter((x) => String(x.particulars).trim().toLowerCase() === particulars.trim().toLowerCase())
      .map((x) => String(x.details).trim().toLowerCase());

    detailsList.forEach((d, i) => {
      const dErr = vText(d, "Checklist details", { min: 3, max: 200 });
      if (dErr) e[`details${i}`] = dErr;
      else {
        const key = d.trim().toLowerCase();
        if (existing.includes(key) || seen.has(key)) e[`details${i}`] = "Checklist item already exists";
        seen.add(key);
      }
    });

    const cErr = vInt(count, "Number of responses", { required: true, min: 1, max: 20 });
    if (cErr) e.count = cErr;
    responseTypes.forEach((r, k) => { if (!r) e[`rt${k}`] = "Select a response type"; });

    if (!tripStatus) e.tripStatus = "Select a trip status";
    if (!dailyStatus) e.dailyStatus = "Select a daily status";

    const rmErr = vMaxLen(remarks, 100, "Remarks");
    if (rmErr) e.remarks = rmErr;

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const startOrder = editing
      ? row.displayOrder
      : (allRows.reduce((m, r) => Math.max(m, Number(r.displayOrder) || 0), 0) + 1);
    const startId = allRows.reduce((m, r) => Math.max(m, Number(String(r.id).replace(/\D/g, "")) || 0), 0);

    // one row per Checklist Details, all sharing particulars + response types
    const payload = detailsList.map((d, i) => ({
      id: editing ? row.id : `VC${String(startId + i + 1).padStart(3, "0")}`,
      userType,
      particulars: particulars.trim(),
      details: d.trim(),
      responseTypes,
      tripStatus,
      dailyStatus,
      remarks: remarks.trim(),
      displayOrder: editing ? row.displayOrder : startOrder + i,
      status,
    }));

    await saveItems(payload);
    setSaving(false);
    onSaved();
  };

  return (
    <div className="vc-overlay" onClick={onClose}>
      <form className="vc-drawer" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate>
        <div className="vc-drawer-head">
          <h5>{editing ? "Edit Checklist Item" : "New Checklist Item"}</h5>
          <button type="button" className="vc-x" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="vc-drawer-body">
          {/* Users + Particulars / Category on ONE row */}
          <div className="vc-row2">
            <div className="vc-field">
              <label>Roles <span>*</span></label>
              <select value={userType} onChange={(e) => setUserType(e.target.value)}>
                <option value="">Select Role</option>
                {USER_TYPES.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              {errors.userType && <small className="vc-err">{errors.userType}</small>}
            </div>
            <div className="vc-field">
              <label>Particulars / Category <span>*</span></label>
              <input value={particulars} onChange={(e) => setParticulars(e.target.value)} placeholder="e.g. Engine, Tyres" />
              {errors.particulars && <small className="vc-err">{errors.particulars}</small>}
            </div>
          </div>

          {/* 2. Checklist Details (multiple) - input and Add button on ONE row */}
          {detailsList.map((d, i) => {
            const last = i === detailsList.length - 1;
            return (
              <div className="vc-field" key={i}>
                <label>Checklist Details {detailsList.length > 1 ? i + 1 : ""} <span>*</span></label>
                <div className="vc-inline">
                  <input value={d} onChange={(e) => setDetail(i, e.target.value)} placeholder="e.g. Check engine oil level" />
                  {!editing && detailsList.length > 1 && (
                    <button type="button" className="vc-icon-btn" onClick={() => removeDetail(i)} title="Remove">
                      <Trash2 size={15} />
                    </button>
                  )}
                  {!editing && last && (
                    <button type="button" className="vc-add-inline" onClick={addDetail} title="Add Checklist Details">
                      <Plus size={16} /> Add
                    </button>
                  )}
                </div>
                {errors[`details${i}`] && <small className="vc-err">{errors[`details${i}`]}</small>}
              </div>
            );
          })}

          {/* 3. Number of Responses + Status on ONE row */}
          <div className="vc-row2">
            <div className="vc-field">
              <label>Number of Responses <span>*</span></label>
              <input type="number" min="1" max="20" value={count} onChange={(e) => onCountChange(e.target.value)} placeholder="e.g. 3" />
              {errors.count && <small className="vc-err">{errors.count}</small>}
            </div>
            <div className="vc-field">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          {/* 4. Response types (one dropdown per number entered) */}
          {responseTypes.map((r, k) => (
            <div className="vc-field" key={k}>
              <label>Response Type {k + 1} <span>*</span></label>
              <select value={r} onChange={(e) => setResponseType(k, e.target.value)}>
                <option value="">Select response type</option>
                {types.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors[`rt${k}`] && <small className="vc-err">{errors[`rt${k}`]}</small>}
            </div>
          ))}

          {/* Trip Status + Daily Status on ONE row */}
          <div className="vc-row2">
            <div className="vc-field">
              <label>Trip Status <span>*</span></label>
              <select value={tripStatus} onChange={(e) => setTripStatus(e.target.value)}>
                <option value="">Select trip status</option>
                {TRIP_STATUSES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.tripStatus && <small className="vc-err">{errors.tripStatus}</small>}
            </div>
            <div className="vc-field">
              <label>Daily Status <span>*</span></label>
              <select value={dailyStatus} onChange={(e) => setDailyStatus(e.target.value)}>
                <option value="">Select daily status</option>
                {DAILY_STATUSES.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {errors.dailyStatus && <small className="vc-err">{errors.dailyStatus}</small>}
            </div>
          </div>

          <div className="vc-field">
            <label>Remarks</label>
            <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional" />
            {errors.remarks && <small className="vc-err">{errors.remarks}</small>}
          </div>

        </div>

        <div className="vc-drawer-foot">
          <button type="button" className="vc-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="vc-btn-primary" disabled={saving}>
            {saving ? "Saving..." : editing ? "Update" : "Save"}
          </button>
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