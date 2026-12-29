import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

/* Attendance (admin). Dates go to the API as "dd-MM-yyyy"; the pages use "yyyy-mm-dd".
     POST daily             { attendanceDate, attendanceStatus, search, page, limit, pagination } -> { data[], summary{ total, present, onLeave, absent } }
     POST monthly-summary   { month, year, roleId, search, page, limit, pagination }              -> { data[] } (one row per employee)
     POST employee-monthly  { employeeId (= authId), month, year }                                 -> { employee, totals, days[] }
   page / limit / pagination are sent empty, as in the API sheet, so the server returns every employee. */
export const ATT_ROLES = ["Admin", "Supervisor", "Driver"]; // roleId 1, 2, 3
export const attRoleId = (name: string) => ATT_ROLES.indexOf(name) + 1;

export const isoToApi = (d: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ""); return m ? `${m[3]}-${m[2]}-${m[1]}` : d; };
/* API status text ("Present", "Absent", "On Leave" / "Leave") -> Present | Absent | Leave */
export const attStatus = (s: any) => (/leave/i.test(String(s)) ? "Leave" : /present/i.test(String(s)) ? "Present" : /off/i.test(String(s)) ? "Weekly Off" : "Absent");

const person = (r: any) => ({
  id: r.authId,
  authId: r.authId,
  empId: r.empId || "",
  name: r.name || "",
  phone: r.mobile || "",
  photo: r.profileImage || "",
  role: r.roleName || "",
  designation: r.designationName || "",
});

export const attendanceApi = {
  daily: async (isoDate: string, status = "") => {
    const { data } = await api.post(ENDPOINTS.attendance.daily, { attendanceDate: isoToApi(isoDate), attendanceStatus: status, search: "", page: "", limit: "", pagination: "" });
    return {
      rows: (data.data || []).map((r: any) => ({
        ...person(r), status: attStatus(r.attendanceStatus), in: r.loginTime || "", out: r.logoutTime || "", hours: r.workedHours || "",
      })),
      summary: data.summary || { total: 0, present: 0, onLeave: 0, absent: 0 },
    };
  },
  monthlySummary: async (month: number, year: number, roleId: number) => {
    const { data } = await api.post(ENDPOINTS.attendance.monthlySummary, { month, year, roleId, search: "", page: "", limit: "", pagination: "" });
    return (data.data || []).map((r: any) => ({
      ...person(r), totalDays: r.totalDays ?? 0, present: r.presentDays ?? 0, leave: r.leaveDays ?? 0, absent: r.absentDays ?? 0, hours: r.totalWorkedHours || "0h 00m",
    }));
  },
  employeeMonthly: async (employeeId: number | string, month: number, year: number) => {
    const { data } = await api.post(ENDPOINTS.attendance.employeeMonthly, { employeeId: Number(employeeId), month, year });
    return {
      employee: person(data.employee || {}),
      present: data.totalPresentDays ?? 0, leave: data.totalLeaveDays ?? 0, absent: data.totalAbsentDays ?? 0, hours: data.totalWorkedHours || "0h 00m",
      days: (data.days || []).map((d: any) => ({
        date: d.attendanceDate, status: attStatus(d.status), in: d.loginTime || "", out: d.logoutTime || "", hours: d.workedHours || "",
      })),
    };
  },
};
