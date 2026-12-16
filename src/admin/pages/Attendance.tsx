import { useState } from "react";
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

/* ---------------- Today ---------------- */
export function TodayAttendance() {
  const staff = useStaff();
  useAttendanceVersion();
  const nav = useNavigate();
  const [filter, setFilter] = useState<any>("All");
  const iso = todayIso();
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const rows = staff.map((s) => ({ ...s, ...getRecord(s, iso) }));
  const count = (s) => rows.filter((r) => r.status === s).length;
  const leaveAbsent = count("Leave") + count("Absent");

  const mark = (r, status) => setRecord(r.id, iso, {
    ...getRecord(r, iso), status,
    in: status === "Present" ? (r.in || nowTime()) : "",
  });

  const cards = [
    { label: "Total Staff", value: rows.length, icon: Users, cls: "fin-blue" },
    { label: "Present", value: count("Present"), icon: UserCheck, cls: "fin-green" },
    { label: "On Leave", value: count("Leave"), icon: UserMinus, cls: "fin-peach" },
    { label: "Absent", value: count("Absent"), icon: UserX, cls: "fin-lav" },
  ];
  const tabs = [
    ["All", `All (${rows.length})`],
    ["Present", `Present (${count("Present")})`],
    ["LeaveAbsent", `Leave / Absent (${leaveAbsent})`],
  ];
  const list = rows.filter((r) => filter === "All" || (filter === "Present" ? r.status === "Present" : r.status === "Leave" || r.status === "Absent"));

  return (
    <>
      <div className="att-cards">
        {cards.map((c) => (
          <div className={`fin-card ${c.cls}`} key={c.label}>
            <span className="fin-lbl">{c.label}</span>
            <div className="fin-row"><b className="fin-num">{c.value}</b><span className="fin-ico"><c.icon size={18} /></span></div>
            <small className="fin-since">{today}</small>
          </div>
        ))}
      </div>
      <div className="panel">
        <div className="att-head-row">
          <div className="tabs">
            {tabs.map(([k, l]) => <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>)}
          </div>
          <button className="btn att-add-btn" onClick={() => nav("/attendance/add")}><Plus size={15} /> Add Attendance</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Role</th><th>Phone</th><th>Check-in</th><th>Status</th><th><Settings2 size={13} style={{ verticalAlign: -2 }} /> Actions</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td><div className="cell-flex"><span className="pic tone-teal att-pic">{initials(r.name)}</span><b>{r.name}</b></div></td>
                  <td>{r.role}</td>
                  <td>{r.phone}</td>
                  <td>{r.in ? <span className="badge b-green"><Clock size={11} /> {r.in}</span> : "N/A"}</td>
                  <td><span className={`badge ${statusCls[r.status]}`}>{r.status}</span></td>
                  <td>
                    <span className="att-acts">
                      <button className={`a-p ${r.status === "Present" ? "on" : ""}`} title="Mark Present" onClick={() => mark(r, "Present")}>P</button>
                      <button className={`a-l ${r.status === "Leave" ? "on" : ""}`} title="Mark Leave" onClick={() => mark(r, "Leave")}>L</button>
                      <button className={`a-a ${r.status === "Absent" ? "on" : ""}`} title="Mark Absent" onClick={() => mark(r, "Absent")}>A</button>
                      <button className="a-e" title="Edit in Add Attendance" aria-label="Edit" onClick={() => nav(`/attendance/add?emp=${r.id}&date=${iso}`)}><Pencil size={14} /></button>
                    </span>
                  </td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={6} className="empty">No employees</td></tr>}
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

/* ---------------- Month attendance (table format, month + year dropdowns) ---------------- */
export function MonthAttendance() {
  const staff = useStaff();
  useAttendanceVersion();
  const now = new Date();
  const [m, setM] = useState<any>(now.getMonth() + 1);
  const [y, setY] = useState<any>(now.getFullYear());
  const years = Array.from({ length: 7 }, (_, i) => now.getFullYear() - 5 + i);
  const isos = monthDates(y, m);

  const data = staff.map((s) => {
    const cells = isos.map((iso) => { const r = getRecord(s, iso); return r ? CODE[r.status] : ""; });
    const c = (k) => cells.filter((x) => x === k).length;
    return { ...s, cells, P: c("P"), A: c("A"), L: c("L") };
  });

  return (
    <div className="panel">
      <div className="att-month-top">
        <h3><CalendarDays size={17} /> Monthly Attendance</h3>
        <div style={{ width: 150 }}><SearchSelect value={MONTHS[m - 1]} options={MONTHS} placeholder="Month" onChange={(v) => { const i = MONTHS.indexOf(v); if (i >= 0) setM(i + 1); }} /></div>
        <div style={{ width: 110 }}><SearchSelect value={String(y)} options={years.map(String)} placeholder="Year" onChange={(v) => v && setY(Number(v))} /></div>
        <Legend />
      </div>
      <div className="att-scroll">
        <table className="att-table">
          <thead>
            <tr>
              <th className="sticky">Employee</th>
              {isos.map((_, d) => <th key={d}>{d + 1}</th>)}
              <th>P</th><th>A</th><th>L</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <td className="sticky"><b>{r.name}</b><small>{r.role}</small></td>
                {r.cells.map((c, i) => <td key={i}><i className={`att-cell c-${c || "none"}`}>{c}</i></td>)}
                <td className="tot g">{r.P}</td><td className="tot r">{r.A}</td><td className="tot o">{r.L}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
