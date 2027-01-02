import { createMasterApi } from "./masterApi";

/* Bookings (URLs: ENDPOINTS.bookings). The screens keep their own field names; they are converted here.
   billToType: 1 existing client (companyId), 2 manual entry (billTo* fields).   operationMode: 1 AC, 2 Non - AC.
   The server generates invoiceNumber and calculates the totals. */

export const OPERATION_MODES = ["AC", "Non - AC"];
const num = (v: any) => Number(v || 0);
const str = (v: any) => String(v ?? "").trim();
const hhmm = (v: any) => String(v ?? "").slice(0, 5);
const day = (v: any) => String(v ?? "").slice(0, 10);

/* one function for list rows (fewer fields) and getById */
export const toUi = (r: any) => ({
  id: r.id,
  invoiceNo: r.invoiceNumber || "",
  invoiceDate: day(r.invoiceDate),
  billMode: Number(r.billToType) === 1 ? "existing" : "manual",
  companyId: r.companyId ?? "",
  companyIdLabel: r.billToName || "",
  customer: r.billToName || "",
  customerAddress: r.billToAddress || "",
  customerGst: r.billToGst || "",
  customerPhone: r.billToContact || "",
  customerEmail: r.billToEmail || "",
  date: day(r.startDate), startTime: hhmm(r.startTime),
  endDate: day(r.endDate), endTime: hhmm(r.endTime),
  from: r.fromLocation || "", to: r.toLocation || "",
  route: `${r.fromLocation || ""} → ${r.toLocation || ""}`,
  seatingCapacityId: r.seatingCapacityId ?? "",
  seatingCapacityIdLabel: r.seatingCapacityName || "",
  seatingCapacity: r.seatingCapacityName || "",
  operationMode: OPERATION_MODES[Number(r.operationMode) - 1] || "",
  packageTypeId: r.packageTypeId ?? "",
  packageTypeIdLabel: r.packageTypeTitle || "",
  packageType: r.packageTypeTitle || "",
  amount: r.packageAmount ?? "",
  extraKmCharges: r.extraKmCharges ?? "",
  extraHourCharges: r.extraHrCharges ?? "",
  driverBatta: r.driverBatta ?? "",
  vehicles: (r.vehicles || []).map((v: any) => ({
    date: day(v.travelDate),
    vehicleId: v.vehicleId, vehicle: v.vehicleNumber || "",
    driverId: v.driverId, driver: v.driverName || "",
  })),
  tollCharges: r.tollCharges ?? "",
  parkingCharges: r.parkingCharges ?? "",
  borderState: r.borderTaxState || "",
  borderTax: r.borderTax ?? "",
  discount: r.discount ?? "",
  advance: r.advanceAmount ?? "",
  advanceDate: day(r.advancePaidDate),
  balancePaidDate: day(r.balancePaidDate),
  bookingStatusId: r.bookingStatusId ?? "",
  bookingStatus: r.bookingStatusTitle || "",
  status: r.status === false ? "Inactive" : "Active",
  active: r.status === undefined || r.status === null ? undefined : ![false, "false", 0, "0"].includes(r.status), // not in the API samples
  notes: r.description || "",
  terms: r.termsAndConditions || [],
  subTotal: r.subTotal,
  cgstAmount: r.cgstAmount,
  sgstAmount: r.sgstAmount,
  grandTotal: r.grandTotal,
  balance: r.balanceAmount,
});

export const toApi = (f: any) => ({
  invoiceDate: f.invoiceDate,
  ...(f.billMode === "existing"
    ? { billToType: 1, companyId: num(f.companyId) }
    : {
      billToType: 2,
      billToName: str(f.customer), billToAddress: str(f.customerAddress), billToGst: str(f.customerGst),
      billToContact: str(f.customerPhone),
      ...(str(f.customerEmail) ? { billToEmail: str(f.customerEmail) } : {}), // optional: "" is rejected
    }),
  startDate: f.date, startTime: f.startTime,
  endDate: f.endDate, ...(f.endTime ? { endTime: f.endTime } : {}),
  fromLocation: str(f.from), toLocation: str(f.to),
  seatingCapacityId: num(f.seatingCapacityId),
  operationMode: OPERATION_MODES.indexOf(f.operationMode) + 1,
  packageTypeId: num(f.packageTypeId),
  packageAmount: num(f.amount),
  extraKmCharges: num(f.extraKmCharges),
  extraHrCharges: num(f.extraHourCharges),
  driverBatta: num(f.driverBatta),
  vehicles: f.vehicles.map((v: any) => ({ travelDate: v.date, vehicleId: num(v.vehicleId), driverId: num(v.driverId) })),
  tollCharges: num(f.tollCharges),
  parkingCharges: num(f.parkingCharges),
  borderTaxState: str(f.borderState),
  borderTax: num(f.borderTax),
  discount: num(f.discount),
  advanceAmount: num(f.advance),
  ...(f.advanceDate ? { advancePaidDate: f.advanceDate } : {}),
  bookingStatusId: num(f.bookingStatusId),
  description: str(f.notes),
  /* Active / In-active. Left out when unknown, so a saved value is not overwritten */
  ...(typeof f.active === "boolean" ? { status: f.active } : {}),
});

/* rawStatus: a booking's status is bookingStatusId, not Active / Inactive. search is not part of this list API */
export const bookingApi = createMasterApi("bookings", [], {
  rawStatus: true, toUi, toApi,
  omitKeys: ["search"],
  listParams: { companyId: "", packageTypeId: "", bookingStatusId: "", fromDate: "", toDate: "" },
});
