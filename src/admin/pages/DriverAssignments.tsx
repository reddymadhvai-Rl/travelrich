import { useCallback, useEffect, useState } from "react";
import { Plus, UserMinus, X, Search, UserRound, ShieldCheck, MapPin, CalendarDays, Activity, Settings2, History, Users, RotateCcw } from "lucide-react";
import api from "../../utils/axiosInstance";
import SearchSelect from "../../components/Select";
import DateField from "../../components/DateField";
import { toast } from "../../components/Toast";
import { apiError } from "../../redux/api/masterApi";
import { employeeApi, roleIdOf } from "../../redux/api/employeeApi";
import { useDrivers } from "../../redux/stores/useDrivers";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { fmtDate, byId } from "../../utils/helpers";
import "../../assets/styles/controls.css";

const URL = "/admin/driverAssignments";
const today = () => new Date().toLocaleDateString("en-CA");
const showDate = (d) => (d ? fmtDate(new Date(`${d}T00:00:00`)) : "N/A");

/* every row of the list API (all pages) */
const fetchList = async (filters) => {
  const out: any[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const { data } = await api.post(`${URL}/list`, { ...filters, page, limit: 100 });
    out.push(...(data?.data || []));
    totalPages = data?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);
  return out;
};

/* dropdowns show names, the API wants ids – the id in the label keeps equal names apart */
const toOptions = (list: any[], idKey: string, nameKey: string) =>
  list.filter((x) => x[idKey]).map((x) => ({ id: Number(x[idKey]), label: `${x[nameKey]} (#${x[idKey]})` }));

/* same look as the other drawers, with its own button text */
const Drawer = ({ title, action, onSubmit, onClose, busy, children }: any) => (
  <>
    <div className="zscrim" onClick={onClose} />
    <form className="zdrawer" onSubmit={onSubmit} noValidate>
      <div className="zdh"><b>{title}</b><button type="button" className="zx" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
      <div className="zdb">{children}</div>
      <div className="zdf">
        <button className="zbtn" type="submit" disabled={busy}>{busy ? "Saving…" : action}</button>
        <button type="button" className="zbtn ghost" onClick={onClose}>Cancel</button>
      </div>
    </form>
  </>
);

const CSS = `
.da .zcard{overflow:visible}
.da .da-filters{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr auto;gap:10px;padding:14px 16px;border-bottom:1px solid var(--zline,#e2e8f0);align-items:center}
.da .da-filters .zf{margin:0;min-width:0}
.da .da-filters input{width:100%;height:40px;box-sizing:border-box;border:1px solid var(--zline,#e2e8f0);border-radius:8px;padding:0 34px 0 12px;font:inherit;background:#fff}
.da .da-filters input:focus{outline:2px solid var(--zb,#2563eb);outline-offset:-1px}
.da .da-search{position:relative}
.da .da-search svg{position:absolute;left:11px;top:12px;color:#94a3b8}
.da .da-search input{padding-left:34px}
.da .da-filters .zbtn{height:40px;justify-content:center}
.da .da-wrap{overflow-x:auto;min-height:280px}
.da table{width:100%;border-collapse:collapse}
.da th{padding:12px 16px;text-align:left;font-size:12.5px;font-weight:600;color:#64748b;background:#f8fafc;white-space:nowrap}
.da th svg{vertical-align:-2px;margin-right:6px}
.da td{padding:12px 16px;border-bottom:1px solid #eef2f7;vertical-align:middle;white-space:nowrap}
.da tbody tr:hover{background:#f8fafc}
.da .da-person{display:flex;align-items:center;gap:10px}
.da .da-person b{display:block;font-weight:600}
.da .da-person small{color:#64748b}
.da .da-av{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#e8eefc;color:#1e3a8a;font-size:12.5px;font-weight:600;flex:none}
.da .da-empty{text-align:center;padding:56px 16px;color:#64748b}
.da .da-empty svg{display:block;margin:0 auto 10px;opacity:.5}
@media (max-width:900px){.da .da-filters{grid-template-columns:1fr 1fr}}
@media (max-width:560px){.da .da-filters{grid-template-columns:1fr}}
`;

const initials = (n) => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export default function DriverAssignments() {
  const drivers = toOptions(useDrivers().filter((d: any) => d.status !== "Inactive"), "authId", "name");
  const sites = toOptions(useMasterRows("siteLocation"), "id", "siteLocationName");
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState(false);
  const [filter, setFilter] = useState({ driver: "", supervisor: "", site: "" });
  const [assign, setAssign] = useState<any>(null);   // assign drawer values
  const [remove, setRemove] = useState<any>(null);   // { row, toDate }
  const [errors, setErrors] = useState<any>({});
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    employeeApi.list(roleIdOf("Supervisor"))
      .then((list: any[]) => setSupervisors(toOptions(list, "authId", "name")))
      .catch((e) => toast.error(apiError(e, "Failed to load supervisors")));
  }, []);

  const idOf = (list, label) => list.find((o) => o.label === label)?.id ?? "";
  const driverId = idOf(drivers, filter.driver);
  const supervisorId = idOf(supervisors, filter.supervisor);
  const siteLocationId = idOf(sites, filter.site);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await fetchList({ supervisorId, driverId, siteLocationId, history }));
    } catch (e) {
      setRows([]);
      toast.error(apiError(e, "Failed to load assignments"));
    }
    setLoading(false);
  }, [supervisorId, driverId, siteLocationId, history]);
  useEffect(() => { load(); }, [load]);

  const send = async (path, body, fallback, done) => {
    setBusy(true);
    try {
      const { data } = await api.post(`${URL}/${path}`, body);
      toast.success(data?.message || fallback);
      done();
      load();
    } catch (e) {
      toast.error(apiError(e, "Could not save"));
    }
    setBusy(false);
  };

  const submitAssign = (ev) => {
    ev.preventDefault();
    const body = {
      driverId: idOf(drivers, assign.driver),
      supervisorId: idOf(supervisors, assign.supervisor),
      fromDate: assign.fromDate,
      siteLocationId: idOf(sites, assign.site),
    };
    const err: any = {
      driver: body.driverId ? "" : "Driver is required",
      supervisor: body.supervisorId ? "" : "Supervisor is required",
      site: body.siteLocationId ? "" : "Site location is required",
      fromDate: body.fromDate ? "" : "From date is required",
    };
    setErrors(err);
    if (Object.values(err).some(Boolean)) return;
    send("assign", body, "Driver assigned", () => setAssign(null));
  };

  const submitRemove = (ev) => {
    ev.preventDefault();
    if (!remove.toDate) { setErrors({ toDate: "To date is required" }); return; }
    send("unassign", { driverId: remove.row.driverId, toDate: remove.toDate }, "Driver removed", () => setRemove(null));
  };

  const openAssign = () => { setErrors({}); setAssign({ driver: "", supervisor: "", site: "", fromDate: today() }); };

  const field = (label, key, control) => (
    <div className={`zf ${errors[key] ? "vf-err" : ""}`} key={key}>
      <label htmlFor={`da_${key}`}>{label}<span className="zreq">*</span></label>
      {control}
      {errors[key] && <small className="zerr" role="alert">{errors[key]}</small>}
    </div>
  );
  const picker = (key, label, list) => field(label, key,
    <SearchSelect id={`da_${key}`} value={assign[key]} options={list.map((o) => o.label)} placeholder={`Search ${label.toLowerCase()}`}
      onChange={(v) => { setAssign((p) => ({ ...p, [key]: v })); setErrors((p) => ({ ...p, [key]: "" })); }} />);
  const term = search.trim().toLowerCase();
  const shown = (term ? rows.filter((r) => [r.driverName, r.driverMobile, r.supervisorName, r.siteLocationName].join(" ").toLowerCase().includes(term)) : [...rows]).sort(byId);
  const reset = () => { setSearch(""); setFilter({ driver: "", supervisor: "", site: "" }); };
  const filterBox = (key, label, list) => (
    <div className="zf">
      <SearchSelect id={`daf_${key}`} value={filter[key]} options={list.map((o) => o.label)} placeholder={label}
        onChange={(v) => setFilter((p) => ({ ...p, [key]: v }))} />
    </div>
  );

  return (
    <div className="zpage da">
      <style>{CSS}</style>
      <div className="zhead">
        <p>Assign drivers to supervisors and site locations</p>
        <div className="zhead-r">
          <button className="zbtn" onClick={openAssign}><Plus size={15} /> Assign Driver</button>
        </div>
      </div>

      <div className="zcard">
        <div className="ztabs">
          {[[false, "Current", Users], [true, "History", History]].map(([value, label, Icon]: any) => (
            <button key={label} className={history === value ? "on" : ""} onClick={() => setHistory(value)}>
              <Icon size={16} />{label}
              {history === value && !loading && <span className="ztab-count">{rows.length}</span>}
            </button>
          ))}
        </div>

        <div className="da-filters">
          <div className="da-search">
            <Search size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or mobile" aria-label="Search assignments" />
          </div>
          {filterBox("driver", "All drivers", drivers)}
          {filterBox("supervisor", "All supervisors", supervisors)}
          {filterBox("site", "All site locations", sites)}
          <button className="zbtn ghost" onClick={reset}><RotateCcw size={14} /> Reset</button>
        </div>

        <div className="da-wrap">
          <table>
            <thead>
              <tr>
                <th>SL No</th>
                <th><UserRound size={14} />Driver</th>
                <th><ShieldCheck size={14} />Supervisor</th>
                <th><MapPin size={14} />Site Location</th>
                <th><CalendarDays size={14} />From Date</th>
                <th><CalendarDays size={14} />To Date</th>
                <th><Activity size={14} />Status</th>
                <th><Settings2 size={14} />Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading && shown.map((r, i) => {
                const active = r.isCurrent && !r.toDate;
                return (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>
                      <div className="da-person">
                        <span className="da-av">{initials(r.driverName)}</span>
                        <span><b>{r.driverName}</b><small>{r.driverMobile || "No mobile"}</small></span>
                      </div>
                    </td>
                    <td>{r.supervisorName || "N/A"}</td>
                    <td>{r.siteLocationName || "N/A"}</td>
                    <td>{showDate(r.fromDate)}</td>
                    <td>{r.toDate ? showDate(r.toDate) : "-"}</td>
                    <td><span className={`zpill ${active ? "st-teal" : "st-gray"}`}>{active ? "Assigned" : "Ended"}</span></td>
                    <td>
                      {active ? (
                        <button className="zbtn ghost" onClick={() => { setErrors({}); setRemove({ row: r, toDate: today() }); }}>
                          <UserMinus size={14} /> Unassign
                        </button>
                      ) : "-"}
                    </td>
                  </tr>
                );
              })}
              {(loading || !shown.length) && (
                <tr><td colSpan={8}><div className="da-empty">
                  <Users size={32} />
                  {loading ? "Loading assignments…" : "No assignments found. Use Assign Driver to add one."}
                </div></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{shown.length}</b></div>
      </div>

      {assign && (
        <Drawer title="Assign Driver" action="Assign" onSubmit={submitAssign} onClose={() => setAssign(null)} busy={busy}>
          {picker("driver", "Driver", drivers)}
          {picker("supervisor", "Supervisor", supervisors)}
          {picker("site", "Site Location", sites)}
          {field("From Date", "fromDate",
            <DateField id="da_fromDate" value={assign.fromDate} onChange={(v) => setAssign((p) => ({ ...p, fromDate: v }))} />)}
        </Drawer>
      )}

      {remove && (
        <Drawer title={`Unassign ${remove.row.driverName}`} action="Unassign" onSubmit={submitRemove} onClose={() => setRemove(null)} busy={busy}>
          {field("To Date", "toDate",
            <DateField id="da_toDate" value={remove.toDate} min={remove.row.fromDate} onChange={(v) => setRemove((p) => ({ ...p, toDate: v }))} />)}
        </Drawer>
      )}
    </div>
  );
}