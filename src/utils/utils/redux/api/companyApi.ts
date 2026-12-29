import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";
import { createMasterApi } from "./masterApi";

/* Company APIs (URLs: ENDPOINTS.companies and ENDPOINTS.employees).
   The screens use their own field names and yyyy-mm-dd dates; they are converted here.
   Operation type: 1 AC, 2 Non-AC.   Mode of operation: 1 AC, 2 Non-AC, 3 Both. */

const TYPE_NAME: Record<number, string> = { 1: "AC", 2: "Non-AC" };
const typeNo = (name: string) => (name === "AC" ? 1 : 2);
const text = (v: any) => (v === null || v === undefined ? "" : String(v));
const withId = (id: any) => (id ? { id } : {}); // existing rows keep their id, new rows have none
/* API "dd-MM-yyyy" <-> screen "yyyy-mm-dd" */
const flipDate = (v: any) => (/^(\d{2}-\d{2}-\d{4}|\d{4}-\d{2}-\d{2})$/.test(v || "") ? v.split("-").reverse().join("-") : v || "");

const toUi = (r: any) => ({
  ...r,
  name: r.clientName || "",
  contactPerson: r.pocName || "",
  contactNumber: text(r.pocContact),
  email: r.pocMailIds || "",
  pocDesignation: r.pocDepartment || "",
  gstNumber: r.gstDetails || "",
  codeLocation: r.codeLocation || "",
  serviceSince: text(r.serviceSince),
  workingDays: r.noOfWorkingDays || "",
  address: r.companyAddress || "",
  location: { site: r.companyLocation || "", lat: r.latitude ?? "", lon: r.longitude ?? "" },
  sez: { isSez: Number(r.isSez) === 1 ? "Yes" : "No", lutNo: r.lutNo || "" },
  agreementDate: flipDate(r.agreementDate),
  agreementValidity: flipDate(r.agreementValidTill),
  addendumDates: r.addendumDates || "",
  dieselRate: text(r.agreementDieselRate),
  status: r.status === false ? "Inactive" : "Active",
  routes: (r.routes || []).map((x: any) => {
    const routeName = x.routeName || `Route #${x.routeId}`;
    return {
      id: x.id, routeId: x.routeId, routeName, savedName: routeName,
      seating: text(x.seatingCapacity), shift: text(x.shifts), shiftTiming: x.shiftTimings || "", monthlyKm: text(x.monthlyKm),
      mode: (x.operations || []).map((o: any) => TYPE_NAME[o.operationType]).join(", "),
      packages: (x.operations || []).map((o: any) => ({ id: o.id, type: TYPE_NAME[o.operationType], amount: text(o.packageAmount), kmpl: text(o.kmpl) })),
    };
  }),
  penaltyClauses: (r.penalties || []).map((p: any) => ({ id: p.id, clause: p.penaltyClause || "", amount: text(p.amount) })),
});

/* form.routes[].routeId is filled in by the slice before this runs */
const toApi = (f: any) => ({
  clientName: text(f.name).trim(),
  serviceSince: Number(f.serviceSince),
  noOfWorkingDays: text(f.workingDays).trim(),
  pocDepartment: text(f.pocDesignation).trim(),
  pocName: text(f.contactPerson).trim(),
  pocMailIds: text(f.email).trim(),
  pocContact: text(f.contactNumber).trim(),
  gstDetails: text(f.gstNumber).trim(),
  codeLocation: text(f.codeLocation).trim(),
  isSez: f.sez?.isSez === "Yes" ? 1 : 0,
  ...(f.sez?.isSez === "Yes" ? { lutNo: text(f.sez.lutNo).trim() } : {}),
  companyAddress: text(f.address).trim(),
  companyLocation: text(f.location?.site).trim(),
  latitude: Number(f.location?.lat),
  longitude: Number(f.location?.lon),
  agreementDate: flipDate(f.agreementDate),
  agreementValidTill: flipDate(f.agreementValidity),
  addendumDates: text(f.addendumDates).trim(),
  agreementDieselRate: Number(f.dieselRate),
  routes: (f.routes || []).map((r: any) => ({
    ...withId(r.id),
    routeId: r.routeId,
    seatingCapacity: Number(r.seating),
    shifts: text(r.shift).trim(),
    shiftTimings: text(r.shiftTiming).trim(),
    monthlyKm: Number(r.monthlyKm),
    operationMode: r.packages.length === 2 ? 3 : typeNo(r.packages[0].type),
    operations: r.packages.map((p: any) => ({ ...withId(p.id), operationType: typeNo(p.type), packageAmount: Number(p.amount), kmpl: Number(p.kmpl) })),
  })),
  penalties: (f.penaltyClauses || []).map((p: any) => ({ ...withId(p.id), penaltyClause: text(p.clause).trim(), amount: Number(p.amount) })),
});

export const companyApi = {
  ...createMasterApi("companies", [], { rawStatus: true, toUi, toApi }),
  /* companies assigned to a supervisor */
  getAssigned: async (userId: number | string) => (await api.get(ENDPOINTS.employees.assignedCompany(userId))).data.data,
  assign: async (userId: number | string, companyIds: number[]) =>
    (await api.post(ENDPOINTS.employees.assignCompany, { userId: Number(userId), companyIds })).data,
};
