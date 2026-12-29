import api from "../../utils/axiosInstance";
import { ENDPOINTS, FILE_BASE_URL } from "../../config/config";

/* Vehicle sections:  GET / PUT  /admin/vehicles/:id/<path>
     ownership, maintenance, office-use, first-aid, tools  -> JSON
     finance, documents, photos                            -> multipart form data (they carry files)
   Fuel logs:  POST / PUT / GET / DELETE  /admin/vehicles/:id/fuel-logs
   Each section is defined as  [form field, API field, type]  and converted both ways below. */

type Kind = "text" | "num" | "date" | "bool" | "file" | Record<string, string>; // object = form label -> API value
type Field = [string, string, Kind?];

const same = (keys: string[], kind: Kind): Field[] => keys.map((k) => [k, k, kind]);

export const TOOL_KEYS = ["stepney", "stepneyRod", "jack", "jackRod", "wheelSpanner", "towRod", "toolKit", "torch",
  "warningTriangle", "fireExtinguisher", "safetyHammer", "umbrella"];
export const AID_KEYS = ["adhesiveBandages", "gauzePads", "cottonRoll", "rollerBandage", "crepeBandage",
  "antisepticSolution", "adhesiveTape", "scissors", "burnDressing", "antisepticCream"];

/* Ownership values are the ones the server accepts. For the other two, the API sample only shows "active" and "Ac": confirm the rest. */
const OWNERSHIP_API = { "Company-owned": "company_owned", Leased: "leased", Attached: "attached" };
const HYPO_API = { "Loan active": "active", "Loan closed": "closed" };
const AC_API = { AC: "Ac", "Non-AC": "Non-Ac" };

/* key = tab id in VehicleForm */
export const SECTION_DEFS: Record<string, { path: string; multipart?: boolean; fields: Field[] }> = {
  ownership: {
    path: "ownership",
    fields: [["ownership", "ownershipType", OWNERSHIP_API], ["ownerName", "ownerName"], ["ownerContact", "ownerContact"], ["ownerAddress", "ownerAddress"]],
  },
  finance: {
    path: "finance", multipart: true,
    fields: [
      ["financier", "financierName"], ["loanAccountNo", "loanAccountNumber"], ["loanAmount", "totalLoanAmount", "num"],
      ["emiTenure", "emiTenure", "num"], ["balanceMonths", "balanceMonths", "num"], ["emiAmount", "emiAmount", "num"],
      ["emiDeductionDate", "emiDay", "num"], ["outstandingPrincipal", "outstandingPrincipal", "num"],
      ["hypothecationStatus", "hypothecationStatus", HYPO_API], ["assetValue", "assetValue", "num"],
      ["emiSchedule", "emiSchedule", "file"],
    ],
  },
  docs: {
    path: "documents", multipart: true,
    fields: [
      ["rcNo", "rcNumber"], ["permitExpiry", "permitExpiryDate", "date"], ["permitDistricts", "permitDistricts"],
      ["fitnessExpiry", "fitnessExpiryDate", "date"], ["insuranceNo", "insurancePolicyNumber"],
      ["insuranceStart", "insuranceStartDate", "date"], ["insuranceExpiry", "insuranceExpiryDate", "date"],
      ["insuranceExpiryTime", "insuranceExpiryTime"], ["insurancePremium", "insurancePremium", "num"],
      ["roadTaxExpiry", "roadTaxExpiryDate", "date"], ["pucExpiry", "pucExpiryDate", "date"],
      ["cityPolicePermitExpiry", "policePermitExpiryDate", "date"], ["tempPermitExpiry", "tempPermitExpiryDate", "date"],
      ["tempPermitCities", "tempPermitCities"], ["tempPermitDistricts", "tempPermitDistricts"],
      ["tempPermitState", "tempPermitState"], ["labourLicenceExpiry", "labourLicenceExpiryDate", "date"],
      ["rcDoc", "rcDocument", "file"], ["permitDoc", "permitDocument", "file"], ["fitnessDoc", "fitnessDocument", "file"],
      ["insuranceDoc", "insuranceDocument", "file"], ["roadTaxDoc", "roadTaxDocument", "file"],
      ["pucDoc", "pucDocument", "file"], ["cityPolicePermitDoc", "policePermitDocument", "file"],
      ["tempPermitDoc", "tempPermitDocument", "file"], ["labourLicenceDoc", "labourLicenceDocument", "file"],
    ],
  },
  maint: {
    path: "maintenance",
    fields: ["docsFile:documentsFileDate", "cloths:clothsDate", "mop:mopDate", "bucket:bucketDate", "brush:brushDate",
      "seatWash:seatWashDate", "seatCoverWash:seatCoverWashDate", "curtainWash:curtainWashDate"]
      .map((p): Field => { const [f, a] = p.split(":"); return [`m_${f}`, a, "date"]; }),
  },
  photos: {
    path: "photos", multipart: true,
    fields: [["duration", "duration"], ["photoFront", "frontPhoto", "file"], ["photoRear", "rearPhoto", "file"],
      ["photoLeft", "leftPhoto", "file"], ["photoRight", "rightPhoto", "file"],
      ["photoInteriorFront", "interiorFrontPhoto", "file"], ["photoInteriorBack", "interiorBackPhoto", "file"]],
  },
  office: {
    path: "office-use",
    fields: [
      ["inductionDate", "inductionDate", "date"], ["client", "assignedClient"], ["route", "assignedRoute"],
      ["rentalType", "rentalOperationType", AC_API], ["monthlyRental", "monthlyAmount", "num"],
      ["rentalDuration", "contractDuration"], ["gps", "gpsInstalled", "bool"], ["gpsDeviceNo", "gpsId"],
      ["cctv", "cctvInstalled", "bool"], ["cctvDeviceNo", "cctvId"], ["rfid", "rfidInstalled", "bool"], ["rfidNo", "rfidId"],
    ],
  },
  tools: {
    path: "tools",
    fields: [...TOOL_KEYS.map((k): Field => [`tool_${k}`, k, "bool"]),
      ...TOOL_KEYS.map((k): Field => [`toolDate_${k}`, `${k}HandoverDate`, "date"]),
      ["toolsInspectionDate", "lastInspectionDate", "date"], ["toolsRemarks", "remarks"]],
  },
  aid: {
    path: "first-aid",
    fields: [...AID_KEYS.map((k): Field => [`fa_${k}`, k, "bool"]),
      ...AID_KEYS.map((k): Field => [`faValid_${k}`, `${k}ValidUntil`, "date"]),
      ["aidInspectionDate", "lastInspectionDate", "date"], ["aidRemarks", "remarks"]],
  },
};

/* an ID is only sent when its device is installed */
const DEVICE_OF: Record<string, string> = { gpsDeviceNo: "gps", cctvDeviceNo: "cctv", rfidNo: "rfid" };

export const fileUrl = (p: string) => (/^https?:\/\//i.test(p) ? p : `${FILE_BASE_URL}/${p.replace(/^\/+/, "")}`);

/* item date field -> its Yes / No field */
export const dateOwner = (key: string) => (/^(toolDate|faValid)_/.test(key) ? key.replace("toolDate_", "tool_").replace("faValid_", "fa_") : "");

/* API object -> form values */
const toForm = (fields: Field[], r: any) => {
  const out: Record<string, any> = {};
  fields.forEach(([key, name, kind = "text"]) => {
    const v = r?.[name];
    if (v === undefined || v === null || v === "") return;
    if (typeof kind === "object") out[key] = Object.keys(kind).find((label) => kind[label].toLowerCase() === String(v).toLowerCase()) ?? String(v);
    else if (kind === "bool") out[key] = v === true || v === "true" ? "Yes" : "No";
    else if (kind === "date") out[key] = String(v).slice(0, 10);
    else if (kind === "file") out[key] = fileUrl(String(v));
    else out[key] = String(v);
  });
  /* the server can return a date for an item marked No - don't show it */
  Object.keys(out).forEach((k) => { const o = dateOwner(k); if (o && out[o] !== "Yes") out[k] = ""; });
  return out;
};

/* form value -> API value (null = empty) */
const value = (v: any, kind: Kind) => {
  if (kind === "bool") return v === "Yes";
  const s = String(v ?? "").trim();
  if (!s) return null;
  if (typeof kind === "object") return kind[s] ?? s;
  return kind === "num" ? Number(s) : s;
};

const toBody = (section: string, form: any) => {
  const { fields, multipart } = SECTION_DEFS[section];
  const get = (key: string) => {
    if (key === "assetValue" && form.ownership !== "Company-owned") return 0; // hidden field, but the server requires a number
    return DEVICE_OF[key] && form[DEVICE_OF[key]] !== "Yes" ? "" : form[key];
  };
  if (!multipart) /* item dates are sent as "" when empty or when the item is No, as in the API sample */
  if (!multipart) return Object.fromEntries(fields.map(([key, name, kind = "text"]) => {
    const owner = dateOwner(key);
    return [name, owner ? (form[owner] === "Yes" && form[key]) || "" : value(get(key), kind)];
  }));
  const fd = new FormData();
  fields.forEach(([key, name, kind = "text"]) => {
    if (kind === "file") { if (form[key] instanceof File) fd.append(name, form[key]); return; } // a saved URL is not uploaded again
    const v = value(get(key), kind);
    if (v !== null) fd.append(name, String(v));
  });
  return fd;
};

export const vehicleSectionApi = {
  /* form values of one section; {} when nothing has been saved yet */
  get: async (id: number | string, section: string) => {
    const { path, fields } = SECTION_DEFS[section];
    try {
      const { data } = await api.get(ENDPOINTS.vehicles.section(id, path));
      return toForm(fields, data?.data);
    } catch (error: any) {
      if (error?.response?.status === 404) return {};
      throw error;
    }
  },
  save: async (id: number | string, section: string, form: any) => {
    const { path, multipart } = SECTION_DEFS[section];
    const config = multipart ? { headers: { "Content-Type": "multipart/form-data" } } : undefined;
    return (await api.put(ENDPOINTS.vehicles.section(id, path), toBody(section, form), config)).data;
  },
};

/* ---------- fuel logs ---------- */
export const FUEL_FIELDS = ["fuelDate", "fuelLitres", "fuelRate", "odometerKm", "mileage", "adBlueDate", "adBlueLitres", "adBlueRate"];
const fuelBody = (f: any) => Object.fromEntries(FUEL_FIELDS.map((k) => [k, value(f[k], k.endsWith("Date") ? "date" : "num")]));

export const fuelLogsApi = {
  /* every entry (loops through the server pages) – the screen pages on the client */
  list: async (vehicleId: number | string) => {
    const out: any[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const { data } = await api.post(ENDPOINTS.vehicles.fuel.list(vehicleId), { page, limit: 100, search: "", pagination: true });
      out.push(...(data.data || []));
      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);
    return out;
  },
  getById: async (vehicleId: number | string, id: number | string) => {
    const { data } = await api.get(ENDPOINTS.vehicles.fuel.byId(vehicleId, id));
    return data?.data || data;
  },
  create: async (vehicleId: number | string, form: any) => (await api.post(ENDPOINTS.vehicles.fuel.create(vehicleId), fuelBody(form))).data,
  update: async (vehicleId: number | string, id: number | string, form: any) => (await api.put(ENDPOINTS.vehicles.fuel.byId(vehicleId, id), fuelBody(form))).data,
  remove: async (vehicleId: number | string, id: number | string) => (await api.delete(ENDPOINTS.vehicles.fuel.byId(vehicleId, id))).data,
};
