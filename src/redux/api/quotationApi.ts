import { createMasterApi } from "./masterApi";

/* Quotations (URLs: ENDPOINTS.quotations). The screens keep form strings; they are converted here.
   vehicleAge: 1 New, 2 Old. The server generates quotationNumber and the standard terms. */

export const VEHICLE_AGES = [{ id: 1, name: "New" }, { id: 2, name: "Old" }];
export const RATE_KEYS = ["acAmount", "acExtraKm", "acExtraHr", "acKmpl", "nonAcAmount", "nonAcExtraKm", "nonAcExtraHr", "nonAcKmpl"];

const str = (v: any) => String(v ?? "").trim();
const text = (v: any) => (v === null || v === undefined ? "" : String(v));

export const toUi = (r: any) => ({
  id: r.id,
  quoteNo: r.quotationNumber || "",
  date: str(r.quotationDate).slice(0, 10),
  companyId: r.companyId ?? "",
  customer: r.customerName || "",
  address: r.companyAddress || "",
  stateId: r.stateId ?? "",
  state: r.stateName || "",
  pincode: text(r.pincode),
  place: r.place || "",
  subject: r.subject || "",
  diesel: text(r.dieselPrice),
  salutation: r.salutation || "",
  rows: (r.items || []).map((x: any) => ({
    id: String(x.id),
    vehicleAge: text(x.vehicleAge), vehicleAgeName: x.vehicleAgeName || "",
    seatingCapacityId: x.seatingCapacityId ?? "", seatingName: x.seatingCapacityTitle || "",
    workingDays: text(x.workingDays), monthlyKm: text(x.monthlyKm),
    shift: x.shift || "", location: x.location || "",
    ...Object.fromEntries(RATE_KEYS.map((k) => [k, text(x[k])])),
  })),
  extra: r.additionalTerms || [],
  terms: r.termsAndConditions || [],
});

export const toApi = (f: any) => ({
  companyId: Number(f.companyId),
  quotationDate: f.date,
  place: str(f.place),
  companyAddress: str(f.address),
  stateId: Number(f.stateId),
  pincode: str(f.pincode),
  subject: str(f.subject),
  dieselPrice: Number(f.diesel),
  items: f.rows.map((r: any) => ({
    vehicleAge: Number(r.vehicleAge),
    seatingCapacityId: Number(r.seatingCapacityId),
    workingDays: Number(r.workingDays),
    monthlyKm: Number(r.monthlyKm),
    shift: str(r.shift),
    location: str(r.location),
    /* empty rates are left out */
    ...Object.fromEntries(RATE_KEYS.filter((k) => str(r[k]) !== "").map((k) => [k, Number(r[k])])),
  })),
  additionalTerms: f.extra.map(str).filter(Boolean),
});

export const quotationApi = createMasterApi("quotations", [], {
  rawStatus: true, toUi, toApi,
  omitKeys: ["status"],
  listParams: { companyId: "", stateId: "", fromDate: "", toDate: "" },
});
