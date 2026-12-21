import { createStore } from "./masterStore";

/* =====================================================================
   Team module – DUMMY front-end data (Roles, Page Access, Driver↔Vehicle
   assignments, Advance Payments). Swap each store for an API later.
   ===================================================================== */

export const ROLE_SEED = [
  { id: 1, name: "Super Admin", description: "Full access to every page", status: "Active" },
  { id: 2, name: "Manager", description: "Manages fleet, bookings and staff", status: "Active" },
  { id: 3, name: "Dispatcher", description: "Assigns vehicles and drivers to trips", status: "Active" },
  { id: 4, name: "Accountant", description: "Payments, invoices and payroll", status: "Active" },
];
export const roleStore = createStore(ROLE_SEED);

/* every page that can be switched on / off for a role */
export const APP_PAGES = [
  { key: "dashboard", label: "Dashboard", group: "Overview" },
  { key: "notifications", label: "Notifications", group: "Overview" },
  { key: "vehicle-alerts", label: "Important Vehicle Alerts", group: "Overview" },
  { key: "tracking", label: "Tracking", group: "Overview" },
  { key: "vehicles", label: "Vehicles", group: "Fleet" },
  { key: "drivers", label: "Drivers", group: "Fleet" },
  { key: "profiles", label: "Profiles", group: "Fleet" },
  { key: "assign-vehicles", label: "Assign Vehicles", group: "Fleet" },
  { key: "purchases", label: "Purchases", group: "Fleet" },
  { key: "challans", label: "Challans", group: "Fleet" },
  { key: "bookings", label: "Bookings", group: "Business" },
  { key: "trips", label: "Trips", group: "Business" },
  { key: "companies", label: "Companies", group: "Business" },
  { key: "quotations", label: "Quotations", group: "Business" },
  { key: "invoices", label: "Invoices", group: "Business" },
  { key: "email-alerts", label: "Email Alerts", group: "Business" },
  { key: "expenses", label: "Expenses", group: "Finance" },
  { key: "payments", label: "Payments", group: "Finance" },
  { key: "advance-payments", label: "Advance Payments", group: "Finance" },
  { key: "payroll", label: "Payroll", group: "Finance" },
  { key: "payslips", label: "Payslips", group: "Finance" },
  { key: "attendance", label: "Attendance", group: "Finance" },
  { key: "roles", label: "Roles", group: "Team" },
  { key: "users", label: "Users", group: "Team" },
  { key: "page-access", label: "Page Access", group: "Team" },
];
export const PAGE_GROUPS = [...new Set(APP_PAGES.map((p) => p.group))];
export const ACCESS_TYPES = ["view", "add", "edit", "delete"];

const all = (v) => Object.fromEntries(APP_PAGES.map((p) => [p.key, Object.fromEntries(ACCESS_TYPES.map((a) => [a, v]))]));
/* { [roleName]: { [pageKey]: { view, add, edit, delete } } } */
export const accessStore = createStore({
  "Super Admin": all(true),
  Manager: all(false),
  Dispatcher: all(false),
  Accountant: all(false),
});

/* Supervisor personal details (Profiles → Personal Details). Front-end data for now – swap for an API later. */
export const supervisorStore = createStore([]);

/* Saved payslips (Payslips → Add / Manage). Front-end data for now – swap for an API later.
   { id: "PS-202611-001", type: "with" | "without", form: {...payslip fields}, createdAt } */
export const payslipStore = createStore([]);

/* driver → vehicle assignments */
export const driverAssignStore = createStore([]);

/* Advance payments (booking advances) */
export const advanceStore = createStore([
  { id: "ADV-101", date: "2026-11-20", booking: "BK-1021", customer: "Sri Lakshmi Travels", amount: 5000, mode: "UPI", reference: "UPI-5521908", receivedBy: "Admin", status: "Received" },
  { id: "ADV-102", date: "2026-11-22", booking: "BK-1022", customer: "Rao Family", amount: 2000, mode: "Cash", reference: "", receivedBy: "Rajesh", status: "Received" },
  { id: "ADV-103", date: "2026-11-25", booking: "BK-1024", customer: "Green Valley School", amount: 10000, mode: "Cheque", reference: "CHQ-004512", receivedBy: "Admin", status: "Pending" },
]);


/* Payroll Setup (Attendance → Payroll Setup) – one record per salary month.
   { id: "PSU-001", month: "2026-12", entries: [{ empId, empName, role, workingDays, salary, payStatus: "Pending" | "Completed" }] }
   A month is "Completed" when every employee in it is Completed. Front-end data for now – swap for an API later. */
export const payrollSetupStore = createStore([
  {
    id: "PSU-001", month: "2026-11", entries: [
      { empId: "D1", empName: "Ramesh Kumar", role: "Driver", workingDays: 26, salary: 18000, payStatus: "Completed" },
      { empId: "U1", empName: "Madhavi", role: "Manager", workingDays: 26, salary: 30000, payStatus: "Completed" },
    ],
  },
  {
    id: "PSU-002", month: "2026-12", entries: [
      { empId: "D1", empName: "Ramesh Kumar", role: "Driver", workingDays: 26, salary: 18000, payStatus: "Completed" },
      { empId: "U1", empName: "Madhavi", role: "Manager", workingDays: 26, salary: 30000, payStatus: "Pending" },
    ],
  },
]);
