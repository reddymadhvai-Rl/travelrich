import { useEffect, useSyncExternalStore } from "react";
import { vehicleApi } from "../api/vehicleApi";
import { fmtDate } from "../../utils/helpers";

/* ---------- options ---------- */
export const VEHICLE_TYPES = ["Car", "SUV", "MUV", "Sedan", "Tempo Traveller", "Mini Bus", "Bus"];
export const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
export const OWNERSHIP = ["Owned", "Leased", "Attached"];
export const PERMIT_TYPES = ["Tourist", "State", "National"];
export const VEHICLE_GROUPS = ["Local", "Outstation", "Airport", "Corporate"];
export const VEHICLE_STATUS = ["Available", "Booked", "Under Maintenance", "Inactive", "Blocked", "Retired"];

/* ---------- date helpers (store ISO yyyy-mm-dd) ---------- */
const iso = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
export const daysLeft = (d) => (d ? Math.ceil(((new Date(`${d}T00:00:00`) as any) - new Date().setHours(0, 0, 0, 0)) / 86400000) : null);
export const showDate = (d) => (d ? fmtDate(new Date(`${d}T00:00:00`)) : "");

export const DOC_FIELDS = [
  ["insuranceExpiry", "Insurance"],
  ["fitnessExpiry", "Fitness"],
  ["permitExpiry", "Permit"],
  ["pucExpiry", "Pollution (PUC)"],
  ["roadTaxExpiry", "Road Tax"],
];

/** Optional documents ("if applicable"): alerted on expiry, but never flagged as missing. */
export const OPTIONAL_DOC_FIELDS = [
  ["rcExpiry", "RC"],
  ["nationalPermitExpiry", "National Permit"],
  ["statePermitExpiry", "State Permit"],
];
const ALERT_FIELDS = [...DOC_FIELDS, ...OPTIONAL_DOC_FIELDS];

/** Document compliance is computed from expiry dates, separately from vehicle status. */
export function docState(v) {
  const expired = ALERT_FIELDS.filter(([k]) => daysLeft(v[k]) !== null && daysLeft(v[k]) < 0).map(([, l]) => l);
  const soon = ALERT_FIELDS.filter(([k]) => daysLeft(v[k]) !== null && daysLeft(v[k]) >= 0 && daysLeft(v[k]) <= 30).map(([, l]) => l);
  const missing = DOC_FIELDS.filter(([k]) => !v[k]).map(([, l]) => l);
  if (expired.length) return { label: "Documents Expired", tone: "st-red", expired, soon, missing };
  if (soon.length) return { label: "Expiring Soon", tone: "st-orange", expired, soon, missing };
  if (missing.length) return { label: "Incomplete", tone: "st-gray", expired, soon, missing };
  return { label: "Valid", tone: "st-teal", expired, soon, missing };
}

export function maintenanceState(v) {
  const d = daysLeft(v.nextServiceDue);
  if (d === null) return "Normal";
  return d < 0 ? "Overdue" : d <= 7 ? "Due" : "Normal";
}

/* ---------- vehicles come from the API (POST /admin/vehicles/list) ---------- */
/* API row -> the shape the screens use */
const toUi = (r: any) => ({
  id: String(r.id),
  regNo: r.vehicleNumber ?? "", number: r.vehicleNumber ?? "",
  make: r.vehicleMakeTitle ?? "", makeId: r.vehicleMakeId,
  model: r.vehicleModelName ?? "", modelId: r.vehicleModelId,
  type: r.vehicleTypeTitle ?? "", typeId: r.vehicleTypeId,
  seats: r.seatingCapacity ?? "",
  mfgMonth: r.manufactureMonthYear ?? "",
  regDate: r.registrationDate ?? "",
  chassisNo: r.chassisNumber ?? "",
  engineNo: r.engineNumber ?? "",
  status: r.status === false ? "Inactive" : "Available",
  trip: "No Booking",
});

/* ---------- tiny external store ---------- */
let state: any[] = [];
let loaded = false;
let loading: Promise<void> | null = null;
const subs = new Set<any>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

export async function loadVehicles(force = false) {
  if (loading) return loading;
  if (loaded && !force) return;
  loading = (async () => {
    try {
      state = (await vehicleApi.listAll()).map(toUi);
      loaded = true;
    } catch { /* stays not-loaded, so the next screen tries again */ }
    loading = null;
    emit();
  })();
  return loading;
}

export const useVehicles = () => {
  const rows = useSyncExternalStore(subscribe, () => state);
  useEffect(() => { loadVehicles(); }, []);
  return rows;
};
/* false until the first load has finished */
export const useVehiclesLoaded = () => useSyncExternalStore(subscribe, () => loaded);

/* create (no id) or update; the list is reloaded once the server has answered. Throws the API error. */
export async function saveVehicle(body: Record<string, unknown>, id?: number | string) {
  const { data } = id === undefined ? await vehicleApi.create(body) : await vehicleApi.update(id, body);
  await loadVehicles(true);
  return data;
}
export async function removeVehicle(id: number | string) {
  const { data } = await vehicleApi.remove(id);
  await loadVehicles(true);
  return data;
}

/* ---- vehicle alerts (document / service expiry) ---- */
const FIELDS = [...DOC_FIELDS, ...OPTIONAL_DOC_FIELDS, ["nextServiceDue", "Service Due"]];

/* Important vehicle alerts = every document / service that is expired or due within `within` days. */
export function buildVehicleAlerts(vehicles, within = 30) {
  const rows = [];
  vehicles.forEach((v) => FIELDS.forEach(([key, label]) => {
    const d = daysLeft(v[key]);
    if (d === null || d > within) return;
    rows.push({
      vehicle: v.regNo, vehicleType: v.type, alert: label, expiry: v[key], daysLeft: d,
      severity: d < 0 ? "Expired" : d <= 7 ? "Critical" : "Due Soon",
      detail: d < 0 ? `Expired ${-d} day${-d === 1 ? "" : "s"} ago` : d === 0 ? "Expires today" : `${d} day${d === 1 ? "" : "s"} left`,
    });
  }));
  return rows.sort((a, b) => a.daysLeft - b.daysLeft).map((r, i) => ({ ...r, id: `AL-${i + 1}` }));
}
