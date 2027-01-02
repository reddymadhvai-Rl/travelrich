import { useCallback, useEffect, useState } from "react";
import { Plus, UserMinus, X, Hash, UserRound, Phone, ShieldCheck, MapPin, CalendarDays, Activity, Settings2, History, Users, ChevronDown, Check, Star, MoreHorizontal, Download, RefreshCw } from "lucide-react";
import { Menu } from "../../components/DataPage";
import SearchBar from "../../components/SearchBar";
import { usePagination } from "../../components/Pagination";
import api from "../../utils/axiosInstance";
import SearchSelect from "../../components/Select";
import DateField from "../../components/DateField";
import { toast } from "../../components/Toast";
import { apiError } from "../../redux/api/masterApi";
import { employeeApi, roleIdOf } from "../../redux/api/employeeApi";
import { useDrivers } from "../../redux/stores/useDrivers";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { fmtDate, byId, csvName } from "../../utils/helpers";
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
  const [sortMode, setSortMode] = useState("all"); // all | az | za
  const [fav, setFav] = useState(() => localStorage.getItem("fav_Driver Assignments") === "1");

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
  const shown = (term ? rows.filter((r) => [r.driverName, r.driverMobile, r.supervisorName, r.siteLocationName].join(" ").toLowerCase().includes(term)) : [...rows])
    .sort(sortMode === "all" ? byId : (a, b) => String(a.driverName).localeCompare(String(b.driverName)) * (sortMode === "az" ? 1 : -1));
  const { rows: pageRows, pager } = usePagination(shown);
  const noFilter = { driver: "", supervisor: "", site: "" };
  const defs = [["driver", "Driver", drivers], ["supervisor", "Supervisor", supervisors], ["site", "Site Location", sites]]
    .map(([key, label, list]: any) => ({ key, label, kind: "select", options: list.map((o) => o.label) }));
  const reset = () => { setSearch(""); setFilter(noFilter); setSortMode("all"); };
  const toggleFav = () => { const n = !fav; setFav(n); localStorage.setItem("fav_Driver Assignments", n ? "1" : "0"); };
  const isActive = (r) => r.isCurrent && !r.toDate;
  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [["SL No", "Driver", "Mobile", "Supervisor", "Site Location", "From Date", "To Date", "Status"],
      ...shown.map((r, i) => [i + 1, r.driverName, r.driverMobile, r.supervisorName, r.siteLocationName, showDate(r.fromDate), r.toDate ? showDate(r.toDate) : "", isActive(r) ? "Assigned" : "Ended"])]
      .map((line) => line.map(esc).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = window.URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = csvName("Driver Assignments");
    a.click();
    window.URL.revokeObjectURL(a.href);
  };
  const heads: [string, any][] = [["SL No", Hash], ["Driver", UserRound], ["Mobile", Phone], ["Supervisor", ShieldCheck], ["Site Location", MapPin], ["From Date", CalendarDays], ["To Date", CalendarDays], ["Status", Activity]];
  const views: [string, string][] = [["all", "All Driver Assignments"], ["az", "Name A – Z"], ["za", "Name Z – A"]];

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Assign drivers to supervisors and site locations</p>
        <div className="zhead-r">
          <button className="zbtn" onClick={openAssign}><Plus size={15} /> Assign Driver</button>
        </div>
      </div>

      <div className="zcard">
        <div className="ztabs">
          {[[false, "Current Assignments", Users], [true, "History", History]].map(([value, label, Icon]: any) => (
            <button key={label} className={history === value ? "on" : ""} onClick={() => setHistory(value)}>
              <Icon size={16} />{label}
              {history === value && !loading && <span className="ztab-count">{rows.length}</span>}
            </button>
          ))}
        </div>

        <div className="zbar">
          <div className="zbar-l">
            <Menu trigger={(open) => (
              <button className="zview">{sortMode === "all" ? "All Driver Assignments" : sortMode === "az" ? "Driver Assignments A – Z" : "Driver Assignments Z – A"}<ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none" }} /></button>
            )}>
              {views.map(([k, l]) => (
                <button key={k} className={sortMode === k ? "on" : ""} onClick={() => setSortMode(k)}>{l}{sortMode === k && <Check size={15} />}</button>
              ))}
            </Menu>
            <button className={`zstar ${fav ? "on" : ""}`} onClick={toggleFav} title="Mark as default view" aria-label="Favourite view"><Star size={17} /></button>
          </div>
          <div className="zbar-r">
            <SearchBar value={search} onSearch={setSearch} placeholder="Search driver assignments" defs={defs} quick={["driver", "supervisor", "site"]}
              fv={filter} onFv={(v) => setFilter({ ...noFilter, ...v })} onRefresh={() => { setSortMode("all"); load(); }} />
            <Menu align="right" trigger={() => <button className="zicon" title="More" aria-label="More"><MoreHorizontal size={17} /></button>}>
              <button onClick={exportCsv}><Download size={15} /> Export as CSV</button>
              <button onClick={reset}><RefreshCw size={15} /> Reset view</button>
            </Menu>
          </div>
        </div>

        <div className="zscroll zscroll-fit" role="region" aria-label="Driver Assignments table" aria-busy={loading}>
          <table className="ztable mcards">
            <thead>
              <tr>
                {heads.map(([label, Icon], i) => <th key={label} className={i === 0 ? "idcol" : ""}><Icon size={15} />{label}</th>)}
                <th className="actcol"><Settings2 size={15} />Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading && pageRows.map((r) => (
                <tr key={r.id}>
                  <td className="idcol" data-label="SL No"><span className="zchip">{shown.indexOf(r) + 1}</span></td>
                  <td className="prim" data-label="Driver"><b>{r.driverName || "N/A"}</b></td>
                  <td data-label="Mobile">{r.driverMobile || <span className="zmuted">N/A</span>}</td>
                  <td data-label="Supervisor">{r.supervisorName || <span className="zmuted">N/A</span>}</td>
                  <td data-label="Site Location">{r.siteLocationName || <span className="zmuted">N/A</span>}</td>
                  <td data-label="From Date">{showDate(r.fromDate)}</td>
                  <td data-label="To Date">{r.toDate ? showDate(r.toDate) : <span className="zmuted">N/A</span>}</td>
                  <td className="zst" data-label="Status"><span className={`zpill ${isActive(r) ? "st-teal" : "st-gray"}`}>{isActive(r) ? "Assigned" : "Ended"}</span></td>
                  <td className="actcol" data-label="Actions">
                    <span className="zacts">
                      {isActive(r) ? (
                        <button className="del" title="Unassign" aria-label={`Unassign ${r.driverName}`} onClick={() => { setErrors({}); setRemove({ row: r, toDate: today() }); }}><UserMinus size={16} /></button>
                      ) : <span className="zmuted">-</span>}
                    </span>
                  </td>
                </tr>
              ))}
              {(loading || !shown.length) && (
                <tr><td className="zempty" colSpan={heads.length + 1}>{loading ? <><span className="zspinner" /> Loading driver assignments…</> : "No records found"}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{shown.length}</b></div>
        {pager}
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