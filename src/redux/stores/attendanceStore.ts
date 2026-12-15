import { useSyncExternalStore } from "react";
import { addDays, fmtDate } from "../../utils/helpers";

/* ---- sample data ---- */
const drivers = [
  { id: 1, aadhaar: "4821 7305 1196", name: "Ramesh Kumar", phone: "98480 11122", license: "TS0920190012345", expiry: fmtDate(addDays(210)), status: "On Duty", notes: "8 years experience, outstation trips" },
  { id: 2, aadhaar: "5932 1048 7731", name: "Suresh Reddy", phone: "99890 22334", license: "TS0820180054321", expiry: fmtDate(addDays(45)), status: "On Duty", notes: "Licence renewal due soon" },
  { id: 3, aadhaar: "3076 8812 4459", name: "Mahesh Goud", phone: "90000 33445", license: "AP2820170098765", expiry: fmtDate(addDays(400)), status: "On Duty", notes: "Heavy vehicle (bus) licence" },
  { id: 4, aadhaar: "6410 2297 8803", name: "Anil Yadav", phone: "98660 44556", license: "TS1020200011223", expiry: fmtDate(addDays(12)), status: "Off Duty", notes: "Licence expires in 12 days" },
  { id: 5, aadhaar: "7154 9031 2264", name: "Venkat Rao", phone: "97010 55667", license: "TS0720160077889", expiry: fmtDate(addDays(300)), status: "On Duty", notes: "Family & tourist trips" },
  { id: 6, aadhaar: "2289 5546 1073", name: "Kiran Kumar", phone: "96030 66778", license: "TS0920210033445", expiry: fmtDate(addDays(520)), status: "Off Duty", notes: "Mini bus specialist" },
  { id: 7, aadhaar: "8803 1472 6615", name: "Prasad N", phone: "94400 77889", license: "AP0920190066778", expiry: fmtDate(addDays(260)), status: "On Duty", notes: "Highway driver" },
  { id: 8, aadhaar: "9167 3350 4928", name: "Naresh B", phone: "93900 88990", license: "TS1220180044556", expiry: fmtDate(addDays(330)), status: "On Duty", notes: "Corporate & airport pickups" },
];



/* ---- sample data ---- */
const onLeaveToday = [
  { id: 1, name: "Anil Yadav", role: "Driver", phone: "98660 44556" },
  { id: 2, name: "Kiran Kumar", role: "Driver", phone: "96030 66778" },
  { id: 3, name: "Lavanya P", role: "Booking Executive", phone: "90300 11890" },
];

const attendanceToday = {
  present: [
    { id: 1, name: "Ramesh Kumar", role: "Driver", phone: "98480 11122", time: "06:02 AM" },
    { id: 2, name: "Suresh Reddy", role: "Driver", phone: "99890 22334", time: "06:15 AM" },
    { id: 3, name: "Mahesh Goud", role: "Driver", phone: "90000 33445", time: "06:30 AM" },
    { id: 4, name: "Venkat Rao", role: "Driver", phone: "97010 55667", time: "07:05 AM" },
    { id: 5, name: "Rajesh", role: "Dispatcher", phone: "99120 77001", time: "09:00 AM" },
  ],
  leave: onLeaveToday,
};



/* Shared attendance store used by Today, Add, Month and Year pages and by Payroll.
 * Demo records are generated; anything saved via "Add Attendance" / the Actions column
 * is kept as an override. Replace with API calls later. */

export const STATUSES = ["Present", "Absent", "Leave", "Weekly Off"];
export const CODE = { Present: "P", Absent: "A", Leave: "L", "Weekly Off": "W" };
export const pad = (n) => String(n).padStart(2, "0");
export const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayIso = () => toIso(new Date());

const overrides = new Map(); // `${empId}|${iso}` -> { status, in, out, remarks }
let version = 0;
const subs = new Set<any>();
const emit = () => { version++; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useAttendanceVersion = () => useSyncExternalStore(subscribe, () => version);

// deterministic demo marks for past days
function demoStatus(empIdx, day, dow) {
  if (dow === 0) return "Weekly Off";
  const x = (empIdx * 31 + day * 17) % 23;
  return x === 0 ? "Absent" : x === 1 || x === 2 ? "Leave" : "Present";
}

/* Employees shown on the attendance / payroll pages */
export const staff = [
  ...drivers.map((d) => ({ id: "D" + d.id, name: d.name, role: "Driver", phone: d.phone })),
  { id: "U1", name: "Madhavi", role: "Manager", phone: "98480 00002" },
  { id: "U2", name: "Rajesh", role: "Dispatcher", phone: "99120 77001" },
  { id: "U3", name: "Lavanya P", role: "Booking Executive", phone: "90300 11890" },
];
export const getStaff = () => staff;
export const useStaff = () => staff;

/** Attendance record for one employee on one ISO date (null for future days). */
export function getRecord(emp, iso) {
  const o = overrides.get(`${emp.id}|${iso}`);
  if (o) return o;
  const d = new Date(`${iso}T00:00:00`);
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  if (d > t0) return null;
  if (iso === todayIso()) {
    const p = attendanceToday.present.find((x) => x.name === emp.name);
    if (p) return { status: "Present", in: p.time, out: "", remarks: "" };
    if (attendanceToday.leave.find((x) => x.name === emp.name)) return { status: "Leave", in: "", out: "", remarks: "" };
    return { status: "Absent", in: "", out: "", remarks: "" };
  }
  const idx = getStaff().findIndex((s) => s.id === emp.id);
  const status = demoStatus(idx, d.getDate(), d.getDay());
  return { status, in: status === "Present" ? "09:00 AM" : "", out: status === "Present" ? "06:00 PM" : "", remarks: "" };
}

export function setRecord(empId, iso, rec) {
  overrides.set(`${empId}|${iso}`, { status: "Present", in: "", out: "", remarks: "", ...rec });
  emit();
}

/** Count P/A/L/W for an employee over a list of ISO dates. */
export function summarize(emp, isos) {
  const s = { Present: 0, Absent: 0, Leave: 0, "Weekly Off": 0 };
  isos.forEach((i) => { const r = getRecord(emp, i); if (r) s[r.status]++; });
  return s;
}

export const monthDates = (y, m) => Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`);

export const nowTime = () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }).toUpperCase();
