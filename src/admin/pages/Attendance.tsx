import { useEffect, useState } from "react";
import { toast } from "../../components/Toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  UserCheck, UserX, UserMinus, Users, CalendarDays, Clock, Pencil, Check, Save, Settings2, Plus,
} from "lucide-react";
import SearchSelect from "../../components/Select";
import DateField from "../../components/DateField";
import { vTimeText, timeToMin, vMaxLen } from "../../common/validation";
import {
  STATUSES, CODE, todayIso, getRecord, setRecord, monthDates, nowTime, useAttendanceVersion, useStaff,
} from "../../redux/stores/attendanceStore";
import { attendanceApi, ATT_ROLES, attRoleId } from "../../redux/api/attendanceApi";
import { apiError } from "../../redux/api/masterApi";

const initials = (n) => String(n).split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const statusCls = { Present: "b-green", Leave: "b-amber", Absent: "b-red", "Weekly Off": "b-gray" };

function Legend() {
  return (
    <div className="att-legend">
      <span><i className="c-P">P</i> Present</span><span><i className="c-A">A</i> Absent</span>
      <span><i className="c-L">L</i> Leave</span><span><i className="c-W">W</i> Weekly off</span>
    </div>
  );
}

function StaffSelect({ value, onChange }: any) {
  const staff = useStaff();
  const label = (s) => `${s.name} — ${s.role}`;
  const cur = staff.find((s) => s.id === value);
  return (
    <SearchSelect value={cur ? label(cur) : ""} options={staff.map(label)} placeholder="Search employee"
      onChange={(v) => { const m = staff.find((s) => label(s) === v); if (m) onChange(m.id); }} />
  );
}

/* ---------------- Today (API: POST /admin/attendance/daily) ---------------- */
function Avatar({ r }: any) {
  return r.photo
    ? <img className="pic att-pic" src={r.photo} alt="" style={{ objectFit: "cover" }} onError={(e: any) => { e.currentTarget.style.display = "none"; }} />
    : <span className="pic tone-teal att-pic">{initials(r.name)}</span>;
}
const showIso = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "");

export function TodayAttendance() {
  const [filter, setFilter] = useState<any>("All");
  const [date, setDate] = useState<any>(todayIso());
  const [rows, setRows] = useState<any[]>([]);
  const [sum, setSum] = useState<any>({ total: 0, present: 0, onLeave: 0, absent: 0 });
  const [loading, setLoading] = useState<any>(true);
  const [q, setQ] = useState<any>("");

  useEffect(() => {
    let live = true;
    setLoading(true);
    attendanceApi.daily(date)
      .then((r) => { if (live) { setRows(r.rows); setSum(r.summary); } })
      .catch((e) => { if (live) { setRows([]); toast.error(apiError(e, "Could not load attendance")); } })
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [date]);

  const count = (st) => rows.filter((r) => r.status === st).length;
  const leaveAbsent = sum.onLeave + sum.absent;
  const cards = [
    { label: "Total Staff", value: sum.total, icon: Users, cls: "fin-blue" },
    { label: "Present", value: sum.present, icon: UserCheck, cls: "fin-green" },
    { label: "On Leave", value: sum.onLeave, icon: UserMinus, cls: "fin-peach" },
    { label: "Absent", value: sum.absent, icon: UserX, cls: "fin-lav" },
  ];
  const tabs = [
    ["All", `All (${rows.length})`],
    ["Present", `Present (${count("Present")})`],
    ["LeaveAbsent", `Leave / Absent (${leaveAbsent})`],
  ];
  const t = q.trim().toLowerCase();
  const list = rows
    .filter((r) => filter === "All" || (filter === "Present" ? r.status === "Present" : r.status === "Leave" || r.status === "Absent"))
    .filter((r) => !t || `${r.name} ${r.phone} ${r.role} ${r.empId}`.toLowerCase().includes(t));

  return (
    <>
      <div className="att-cards">
        {cards.map((c) => (
          <div className={`fin-card ${c.cls}`} key={c.label}>
            <span className="fin-lbl">{c.label}</span>
            <div className="fin-row"><b className="fin-num">{c.value}</b><span className="fin-ico"><c.icon size={18} /></span></div>
            <small className="fin-since">{showIso(date)}</small>
          </div>
        ))}
      </div>
      <div className="panel">
        <div className="att-head-row">
          <div className="tabs">
            {tabs.map(([k, l]) => <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>)}
          </div>
          <div className="att-today-tools" style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            {/* "vf zf" = the same input look (height, border, calendar icon) as the forms */}
            <div className="vf zf" style={{ width: 170 }}><DateField value={date} max={todayIso()} clearable={false} onChange={(v) => v && setDate(v)} /></div>
            <div className="zf" style={{ width: 200 }}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee" /></div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Role</th><th>Phone</th><th>Check-in</th><th>Check-out</th><th>Worked Hours</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td><div className="cell-flex"><Avatar r={r} /><div><b>{r.name}</b>{r.empId && <small className="att-sub">{r.empId}</small>}</div></div></td>
                  <td>{r.role}{r.designation && <small className="att-sub">{r.designation}</small>}</td>
                  <td>{r.phone || "N/A"}</td>
                  <td>{r.in ? <span className="badge b-green"><Clock size={11} /> {r.in}</span> : "N/A"}</td>
                  <td>{r.out ? <span className="badge b-gray"><Clock size={11} /> {r.out}</span> : "N/A"}</td>
                  <td>{r.hours || "N/A"}</td>
                  <td><span className={`badge ${statusCls[r.status]}`}>{r.status}</span></td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={7} className="empty">{loading ? "Loading…" : "No employees"}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------------- Add attendance ---------------- */
export function AddAttendance() {
  const staff = useStaff();
  useAttendanceVersion();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [f, setF] = useState<any>(() => {
    const emp = params.get("emp") || staff[0]?.id || "";
    const date = params.get("date") || todayIso();
    const who = staff.find((s) => s.id === emp) || staff[0];
    const cur = who ? getRecord(who, date) : null;
    return { emp, date, status: cur?.status || "Present", in: cur?.in || "", out: cur?.out || "", remarks: cur?.remarks || "" };
  });

  const load = (emp, date) => {
    const who = staff.find((s) => s.id === emp);
    const cur = who ? getRecord(who, date) : null;
    return { emp, date, status: cur?.status || "Present", in: cur?.in || "", out: cur?.out || "", remarks: cur?.remarks || "" };
  };
  const set = (k, v) => setF((p) => (k === "emp" || k === "date" ? load(k === "emp" ? v : p.emp, k === "date" ? v : p.date) : { ...p, [k]: v }));

  const save = (e) => {
    e.preventDefault();
    if (!f.date) return toast.error("Select a date");
    if (f.date > todayIso()) return toast.error("Attendance cannot be marked for a future date");
    if (f.status === "Present") {
      const bad = vTimeText(f.in, "Check-in time") || vTimeText(f.out, "Check-out time");
      if (bad) return toast.error(bad);
      if (f.in && f.out && timeToMin(f.out) <= timeToMin(f.in)) return toast.error("Check-out time must be after check-in time");
    }
    const remarksErr = vMaxLen(f.remarks, 100, "Remarks");
    if (remarksErr) return toast.error(remarksErr);
    setRecord(f.emp, f.date, { status: f.status, in: f.status === "Present" ? f.in || nowTime() : "", out: f.status === "Present" ? f.out : "", remarks: f.remarks });
    toast.success("Attendance saved");
  };

  const dayRows = staff.map((s) => ({ ...s, rec: getRecord(s, f.date) }));

  return (
    <div className="att-add-grid">
      <form className="panel" onSubmit={save} noValidate>
        <h3 className="att-h"><CalendarDays size={17} /> Add Attendance</h3>
        <div className="zf att-f"><label>Employee<span className="zreq">*</span></label><StaffSelect value={f.emp} onChange={(v) => set("emp", v)} /></div>
        <div className="zrow2 att-f">
          <div className="zf"><label>Date<span className="zreq">*</span></label><DateField value={f.date} max={todayIso()} clearable={false} onChange={(v) => set("date", v)} /></div>
          <div className="zf"><label>Status<span className="zreq">*</span></label>
            <select value={f.status} onChange={(e) => set("status", e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
        </div>
        {f.status === "Present" && (
          <div className="zrow2 att-f">
            <div className="zf"><label>Check-in</label><input value={f.in} placeholder="09:00 AM" onChange={(e) => set("in", e.target.value)} /></div>
            <div className="zf"><label>Check-out</label><input value={f.out} placeholder="06:00 PM" onChange={(e) => set("out", e.target.value)} /></div>
          </div>
        )}
        <div className="zf att-f"><label>Remarks</label><input value={f.remarks} maxLength={100} placeholder="Optional note" onChange={(e) => set("remarks", e.target.value)} /></div>
        <div className="att-form-btns">
          <button className="btn" type="submit"><Save size={15} /> Save Attendance</button>
          <button className="btn outline" type="button" onClick={() => nav("/attendance/today")}>Back to Today</button>
        </div>
      </form>

      <div className="panel">
        <h3 className="att-h"><Users size={17} /> Everyone on {new Date(`${f.date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Status</th><th>In</th><th>Out</th></tr></thead>
            <tbody>
              {dayRows.map((r) => (
                <tr key={r.id} className={r.id === f.emp ? "att-sel" : ""} onClick={() => set("emp", r.id)} style={{ cursor: "pointer" }}>
                  <td><b>{r.name}</b><small className="att-sub">{r.role}</small></td>
                  <td>{r.rec ? <span className={`badge ${statusCls[r.rec.status]}`}>{r.rec.status}</span> : "N/A"}</td>
                  <td>{r.rec?.in || "N/A"}</td><td>{r.rec?.out || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Monthly attendance (API: POST /admin/attendance/monthly-summary + employee-monthly) ---------------- */
export function MonthAttendance() {
  const now = new Date();
  const [m, setM] = useState<any>(now.getMonth() + 1);
  const [y, setY] = useState<any>(now.getFullYear());
  const [role, setRole] = useState<any>("Driver");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState<any>(true);
  const [q, setQ] = useState<any>("");
  const [sel, setSel] = useState<any>(null);          // employee whose day-by-day detail is open
  const [detail, setDetail] = useState<any>(null);
  const [dLoading, setDLoading] = useState<any>(false);
  const years = Array.from({ length: 7 }, (_, i) => now.getFullYear() - 5 + i);

  useEffect(() => {
    let live = true;
    setLoading(true); setSel(null); setDetail(null);
    attendanceApi.monthlySummary(m, y, attRoleId(role))
      .then((r) => live && setRows(r))
      .catch((e) => { if (live) { setRows([]); toast.error(apiError(e, "Could not load monthly attendance")); } })
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [m, y, role]);

  const open = (r) => {
    setSel(r); setDetail(null); setDLoading(true);
    attendanceApi.employeeMonthly(r.authId, m, y)
      .then(setDetail)
      .catch((e) => toast.error(apiError(e, "Could not load employee attendance")))
      .finally(() => setDLoading(false));
    setTimeout(() => document.getElementById("att-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const t = q.trim().toLowerCase();
  const list = rows.filter((r) => !t || `${r.name} ${r.phone} ${r.empId}`.toLowerCase().includes(t));

  return (
    <>
      <div className="panel">
        <div className="att-month-top">
          <h3><CalendarDays size={17} /> Monthly Attendance</h3>
          <div style={{ width: 150 }}><SearchSelect value={MONTHS[m - 1]} options={MONTHS} placeholder="Month" onChange={(v) => { const i = MONTHS.indexOf(v); if (i >= 0) setM(i + 1); }} /></div>
          <div style={{ width: 110 }}><SearchSelect value={String(y)} options={years.map(String)} placeholder="Year" onChange={(v) => v && setY(Number(v))} /></div>
          <div style={{ width: 150 }}><SearchSelect value={role} options={ATT_ROLES} placeholder="Role" onChange={(v) => v && setRole(v)} /></div>
          <div className="zf" style={{ width: 200 }}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee" /></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Role</th><th>Phone</th><th>Total Days</th><th>Present</th><th>Leave</th><th>Absent</th><th>Worked Hours</th><th>View</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} className={sel?.id === r.id ? "att-sel" : ""}>
                  <td><div className="cell-flex"><Avatar r={r} /><div><b>{r.name}</b>{r.empId && <small className="att-sub">{r.empId}</small>}</div></div></td>
                  <td>{r.role}{r.designation && <small className="att-sub">{r.designation}</small>}</td>
                  <td>{r.phone || "N/A"}</td>
                  <td>{r.totalDays}</td>
                  <td className="tot g">{r.present}</td><td className="tot o">{r.leave}</td><td className="tot r">{r.absent}</td>
                  <td>{r.hours}</td>
                  <td><button className="btn outline" type="button" onClick={() => open(r)} style={{ padding: "4px 12px" }}>View days</button></td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={9} className="empty">{loading ? "Loading…" : "No employees"}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {sel && (
        <div className="panel" id="att-detail">
          <div className="att-month-top">
            <h3><Users size={17} /> {sel.name} — {MONTHS[m - 1]} {y}</h3>
            {detail && <span className="badge b-green">Present {detail.present}</span>}
            {detail && <span className="badge b-amber">Leave {detail.leave}</span>}
            {detail && <span className="badge b-red">Absent {detail.absent}</span>}
            {detail && <span className="badge b-gray">Worked {detail.hours}</span>}
            <button className="btn outline" type="button" onClick={() => { setSel(null); setDetail(null); }} style={{ marginLeft: "auto" }}>Close</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Status</th><th>Check-in</th><th>Check-out</th><th>Worked Hours</th></tr></thead>
              <tbody>
                {(detail?.days || []).map((d) => (
                  <tr key={d.date}>
                    <td>{d.date}</td>
                    <td><span className={`badge ${statusCls[d.status]}`}>{d.status}</span></td>
                    <td>{d.in || "N/A"}</td><td>{d.out || "N/A"}</td><td>{d.hours || "N/A"}</td>
                  </tr>
                ))}
                {!detail?.days?.length && <tr><td colSpan={5} className="empty">{dLoading ? "Loading…" : "No records"}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}