import { useSyncExternalStore } from "react";
import { fmtDate, addDays, fmtTime } from "../../utils/helpers";

/* Tiny external store factory – lets a DataPage (Master Data screens) and other
   forms (e.g. the Vehicle form) share the same list of records. */
export function createStore(seed: any) {
  let state: any = seed;
  const subs = new Set<any>();
  return {
    get: () => state,
    set: (next) => { state = typeof next === "function" ? next(state) : next; subs.forEach((f) => f()); },
    subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
  };
}

export function useStore(store: any): any {
  return useSyncExternalStore(store.subscribe, store.get);
}

/* ---------- Master data ---------- */
/* Master data shared by the dropdowns across the app */
export const branchStore = createStore([
  { id: 1, name: "Hyderabad Head Office", code: "HYD", city: "Hyderabad", state: "Telangana", contactName: "Madhavi", contactMobile: "9848011122", email: "hyd@dineshtravels.in", address: "Plot 12, Banjara Hills, Hyderabad", status: "Active" },
  { id: 2, name: "Vijayawada Branch", code: "VJA", city: "Vijayawada", state: "Andhra Pradesh", contactName: "Suresh Reddy", contactMobile: "9989022334", email: "vja@dineshtravels.in", address: "MG Road, Vijayawada", status: "Active" },
  { id: 3, name: "Bengaluru Branch", code: "BLR", city: "Bengaluru", state: "Karnataka", contactName: "Kiran Kumar", contactMobile: "9603066778", email: "blr@dineshtravels.in", address: "Indiranagar, Bengaluru", status: "Inactive" },
]);

/* active names only – used by dropdowns elsewhere in the app */
const activeNames = (rows, key = "name") => rows.filter((r) => r.status !== "Inactive").map((r) => r[key]);
export const useBranches = () => activeNames(useStore(branchStore));
/* NOTE: the API-backed masters (fuel types, vehicle category / make, expense heads, leave types,
   support titles, site locations) live in Redux – see redux/masterActions.ts and redux/stores/masterHooks.ts */

/* store with add / update / remove helpers (used by Drivers, which have their own add/edit pages) */
export function createCrudStore(seed = []) {
  const store = createStore(seed);
  let seq = seed.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
  const same = (a, b) => String(a) === String(b);
  return {
    ...store,
    add: (body) => { const row = { ...body, id: seq++ }; store.set((p) => [...p, row]); return row; },
    update: (id, body) => store.set((p) => p.map((r) => (same(r.id, id) ? { ...r, ...body } : r))),
    remove: (id) => store.set((p) => p.filter((r) => !same(r.id, id))),
  };
}
export const stateStore = createStore([
  { id: 1, name: "Telangana", status: "Active" },
  { id: 2, name: "Andhra Pradesh", status: "Active" },
  { id: 3, name: "Karnataka", status: "Active" },
  { id: 4, name: "Tamil Nadu", status: "Active" },
  { id: 5, name: "Maharashtra", status: "Inactive" },
]);
const sampleDriver = (id, name, mobile, gender, location, joined, salary, status = "Active") => ({
  id, name, gender, mobileNumber: mobile, workLocation: location, dateOfJoining: joined, salary, status,
  maritalStatus: "Married", bloodGroup: "O+", dateOfBirth: "1988-05-14", email: "", nationality: "Indian", workingDays: "26 days",
  drivingLicenceType: "Transport", drivingLicenceNumber: `TS0920${id}0012345`, drivingLicenceExpiry: "2028-03-31",
});
export const driverStore = createCrudStore([
  sampleDriver(1, "Ramesh Kumar", "9848011122", "Male", "Hyderabad", "2021-06-01", 18000),
  sampleDriver(2, "Suresh Reddy", "9989022334", "Male", "Hyderabad", "2020-02-15", 17000),
  sampleDriver(3, "Mahesh Goud", "9000033445", "Male", "Vijayawada", "2019-09-10", 22000),
  sampleDriver(4, "Anil Yadav", "9866044556", "Male", "Hyderabad", "2022-01-20", 16000, "Inactive"),
]);
export const useStates = () => activeNames(useStore(stateStore));

/* ---------- Routes (Master Data – static page for now, swap for an API later) ---------- */
export const routeStore = createStore([
  { id: 1, name: "Hyderabad", latitude: "17.385", longitude: "78.4867", status: "Active" },
  { id: 2, name: "Hyderabad", latitude: "17.385", longitude: "78.4867", status: "Active" },
  { id: 3, name: "Madhapur", latitude: "17.4399", longitude: "78.3908", status: "Active" },
  { id: 4, name: "Secunderabad", latitude: "17.4399", longitude: "78.4983", status: "Inactive" },
]);
export const useRoutes = () => activeNames(useStore(routeStore));

/* ---------- Trips (Route + Driver + Vehicle, from / to, pickup and drop date & time) ---------- */
/* shown in the Trips table:  "12 Dec 2026, 09:30 AM" */
export const tripWhen = (date, time) => (date && time ? `${date}, ${fmtTime(time)}` : date || "");
const sampleTrip = (id, route, driver, vehicle, from, to, d1, t1, d2, t2, status) => ({
  id, route, driver, vehicle, fromLocation: from, toLocation: to,
  pickupDate: fmtDate(addDays(d1)), pickupTime: t1, dropDate: fmtDate(addDays(d2)), dropTime: t2,
  pickup: tripWhen(fmtDate(addDays(d1)), t1), drop: tripWhen(fmtDate(addDays(d2)), t2), status,
});
export const tripStore = createStore([
  sampleTrip(1, "Hyderabad – Vijayawada", "Ramesh Kumar", "TS 09 UA 1234", "Hyderabad", "Vijayawada", 0, "06:30", 0, "12:30", "Ongoing"),
  sampleTrip(2, "Madhapur – Airport", "Suresh Reddy", "TS 08 UB 4521", "Madhapur", "Shamshabad Airport", 1, "09:00", 1, "10:30", "Scheduled"),
  sampleTrip(3, "Hyderabad – Bengaluru", "Mahesh Goud", "AP 28 TC 7788", "Hyderabad", "Bengaluru", -2, "20:00", -1, "06:00", "Completed"),
]);
