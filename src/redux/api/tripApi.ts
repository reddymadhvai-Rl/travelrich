import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";
import { createMasterApi } from "./masterApi";

/* Trips (admin / supervisor): create, list, update/:id, delete/:id (update + delete only before the trip starts).
   API  : tripDate "dd-MM-yyyy", pickupTime / dropTime "06:30 AM" (list returns "06:30:00 AM"), status 1-4, empId, vehicleId, from / to name + lat / long.
   Form : tripDate "yyyy-mm-dd", pickupTime / dropTime "HH:mm" (24 h), driver NAME, vehicle NUMBER.
   The page's `transform` adds empId, vehicleId and the from / to coordinates (picked from the Drivers / Vehicles / Routes lists). */
export const TRIP_STATUS = ["New", "Ongoing", "Completed", "Cancelled"]; // status 1, 2, 3, 4
export const tripStatusLabel = (n: any) => TRIP_STATUS[Number(n) - 1] || "New";
export const NEW_TRIP = "New";

/* "17-12-2026" <-> "2026-12-17" */
const dateToUi = (d: any) => { const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(d || "")); return m ? `${m[3]}-${m[2]}-${m[1]}` : String(d || ""); };
const dateToApi = (d: any) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || "")); return m ? `${m[3]}-${m[2]}-${m[1]}` : String(d || ""); };
/* "06:30:00 PM" / "06:30 PM" -> "18:30" ; "18:30" -> "06:30 PM" */
const timeToUi = (t: any) => {
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i.exec(String(t || "").trim());
  if (!m) return String(t || "");
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};
const timeToApi = (t: any) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(t || ""));
  if (!m) return String(t || "");
  const h = Number(m[1]);
  return `${String(h % 12 || 12).padStart(2, "0")}:${m[2]} ${h >= 12 ? "PM" : "AM"}`;
};
const when = (date: string, time: string) => (date && time ? `${date}, ${time}` : date || "");

/* GET /trips/locations (admin, supervisor): company and route locations for the From / To dropdowns.
   `label` is what the dropdown shows, `location` is what the trip API gets. */
export const getTripLocations = async () => {
  const { data } = await api.get(ENDPOINTS.trips.locations);
  return (data?.data?.locations || []).map((l: any) => ({ ...l, label: l.name ? `${l.name} - ${l.location}` : l.location }));
};

export const tripApi = createMasterApi("trips", [], {
  rawStatus: true,                // status is 1-4, not Active / Inactive, and is never sent by the admin
  omitKeys: ["search"],           // the list API has no search key
  listParams: { fromLocation: "", toLocation: "", empId: "", vehicleId: "", fromDate: "", toDate: "" },
  toUi: (r) => ({
    ...r,
    driver: r.employee?.name || (r.empId ? `Driver #${r.empId}` : ""),
    vehicle: r.vehicle?.vehicleNumber || (r.vehicleId ? `Vehicle #${r.vehicleId}` : ""),
    tripDate: dateToUi(r.tripDate),
    pickupTime: timeToUi(r.pickupTime),
    dropTime: timeToUi(r.dropTime),
    statusNo: Number(r.status),
    status: tripStatusLabel(r.status),
    createdByName: r.createdBy?.name || "",
    startMeterReading: r.startMeterReading ?? "",
    endMeterReading: r.endMeterReading ?? "",
  }),
  toApi: (f) => ({
    empId: Number(f.empId),
    vehicleId: Number(f.vehicleId),
    fromLocation: String(f.fromLocation || "").trim(),
    fromLatitude: Number(f.fromLatitude),
    fromLongitude: Number(f.fromLongitude),
    toLocation: String(f.toLocation || "").trim(),
    toLatitude: Number(f.toLatitude),
    toLongitude: Number(f.toLongitude),
    tripDate: dateToApi(f.tripDate),
    pickupTime: timeToApi(f.pickupTime),
    dropTime: timeToApi(f.dropTime),
  }),
});
export { when as tripWhen };
