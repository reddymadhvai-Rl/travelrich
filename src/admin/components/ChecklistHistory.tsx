import { useEffect, useState } from "react";
import { X } from "lucide-react";
import DateField, { dateToIso } from "../../components/DateField";
import { toast } from "../../components/Toast";
import { vehicleChecklistApi as service } from "../../redux/api/vehicleChecklistApi";
import { apiError } from "../../redux/api/masterApi";

const dmy = (iso) => iso.split("-").reverse().join("-"); // API dates are dd-MM-yyyy
const LIMIT = 10;

/* Admin view of what drivers / supervisors submitted. Uses the vc- styles of the parent page. */
export default function ChecklistHistory() {
  const today = dateToIso(new Date());
  const [f, setF] = useState({ fromDate: today, toDate: today, roleId: "", status: "" });
  const [page, setPage] = useState(1);
  const [res, setRes] = useState<any>({ data: [], total: 0 });
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setPage(1); };

  useEffect(() => {
    if (!f.fromDate || !f.toDate) return;
    let live = true;
    setLoading(true);
    service.history({
      roleId: f.roleId && Number(f.roleId), empId: "", status: f.status && Number(f.status),
      fromDate: dmy(f.fromDate), toDate: dmy(f.toDate), page, limit: LIMIT, pagination: true,
    })
      .then((r) => live && setRes(r))
      .catch((e) => { if (live) { setRes({ data: [], total: 0 }); toast.error(apiError(e, "Could not load history")); } })
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [f, page]);

  const view = async (r) => {
    try { setDetail(await service.historyDetail(r.empId, r.date)); }
    catch (e) { toast.error(apiError(e, "Could not load details")); }
  };
  const pages = Math.max(1, Math.ceil(res.total / LIMIT));
  const yes = (v) => (v ? "Yes" : "No");

  return (
    <>
      <div className="vc-toolbar">
        <DateField value={f.fromDate} max={f.toDate} onChange={(v) => set("fromDate", v)} clearable={false} />
        <DateField value={f.toDate} min={f.fromDate} onChange={(v) => set("toDate", v)} clearable={false} />
        <select className="vc-tb-select" value={f.roleId} onChange={(e) => set("roleId", e.target.value)}>
          <option value="">All Roles</option><option value="2">Supervisor</option><option value="3">Driver</option>
        </select>
        <select className="vc-tb-select" value={f.status} onChange={(e) => set("status", e.target.value)}>
          <option value="">All Status</option><option value="1">Updated</option><option value="0">Not Done</option>
        </select>
      </div>
      <div className="vc-table-wrap">
        <table className="vc-table">
          <thead><tr>{["Date", "Employee", "Role", "Before Trip", "While Driving", "After Trip", "Time", "Status", "Action"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {(loading || !res.data.length) && <tr><td colSpan={9} className="vc-empty">{loading ? "Loading..." : "No records found"}</td></tr>}
            {!loading && res.data.map((r) => (
              <tr key={`${r.empId}-${r.date}`}>
                <td>{r.date}</td><td><b>{r.employeeName}</b></td><td>{r.roleName}</td>
                <td>{yes(r.beforeTrip)}</td><td>{yes(r.whileDriving)}</td><td>{yes(r.afterTrip)}</td>
                <td>{r.time || "-"}</td><td>{r.statusLabel}</td>
                <td><button className="vc-btn-ghost" onClick={() => view(r)}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="vc-toolbar">
        <span>Page {page} of {pages}</span>
        <button className="vc-btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button className="vc-btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>

      {detail && (
        <div className="vc-overlay" onClick={() => setDetail(null)}>
          <div className="vc-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="vc-drawer-head">
              <h5>{detail.employeeName} · {detail.date}</h5>
              <button className="vc-x" onClick={() => setDetail(null)}><X size={18} /></button>
            </div>
            <div className="vc-drawer-body">
              {detail.sections.map((s) => (
                <div className="vc-card" key={s.checklistTime}>
                  <div className="vc-card-head"><b>{s.checklistTimeLabel}</b><small>{s.submitted ? s.time : "Not submitted"}</small></div>
                  {!s.categories.length && <small>No checklist</small>}
                  {s.categories.map((c) => (
                    <div key={c.categoryId}>
                      <b>{c.categoryTitle}</b>
                      {c.items.map((i) => <div className="vc-card-head" key={i.itemId}><span>{i.itemTitle}</span><span>{i.responseName || "-"}</span></div>)}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
