import { DOC_FIELDS, OPTIONAL_DOC_FIELDS, daysLeft } from "./vehicleStore.js";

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
