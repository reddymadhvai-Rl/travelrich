import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { store } from "../store";
import { getAllVehicles, createVehicle, updateVehicle, deleteVehicle } from "../slices/vehicleSlice";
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

/* ---------- vehicles come from the API – data lives in state.vehicles (slices/vehicleSlice.ts) ---------- */
export const useVehicles = () => {
  const dispatch = useAppDispatch();
  const rows = useAppSelector((st) => st.vehicles.items) as any[];
  useEffect(() => {
    const { loaded, fetching } = store.getState().vehicles;
    if (!loaded && !fetching) dispatch(getAllVehicles());
  }, [dispatch]);
  return rows;
};
/* false until the first load has finished */
export const useVehiclesLoaded = () => useAppSelector((st) => st.vehicles.loaded);

/* the pages read the message with apiError(), so keep the same error shape */
const run = async (action: any) => {
  try { return await store.dispatch(action).unwrap(); }
  catch (message) { throw { response: { data: { message } } }; }
};
/* create (no id) or update; the list is reloaded once the server has answered */
export const saveVehicle = (body: Record<string, unknown>, id?: number | string) => run(id === undefined ? createVehicle(body) : updateVehicle({ id, form: body }));
export const removeVehicle = (id: number | string) => run(deleteVehicle(id));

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
