import { createMasterApi } from "./masterApi";
import { branchStore, ensureBranches } from "../stores/branchStore";

/* Spare Drivers: the form shows names and True / False, the API wants ids and booleans.
   The page fills `spareLookups` (name -> id) before saving. */
export const spareLookups: { designation: Record<string, any>; site: Record<string, any> } = { designation: {}, site: {} };
const yesNo = (v: any) => (v === true || v === "true" ? "True" : "False");

export const spareDriverApi = createMasterApi("spareDrivers", [], {
  rawStatus: true, // this API has no status
  omitKeys: ["search", "status"],
  before: ensureBranches,
  listParams: { siteLocationId: "", branchId: "", designationId: "", login: "", payslip: "" }, // empty = all
  toUi: (r) => ({
    ...r,
    designation: r.designationName || "",
    branch: branchStore.get().find((b) => String(b.id) === String(r.branchId))?.name || r.branchName || "", // Master Data name
    siteLocation: r.siteLocationName || "",
    login: yesNo(r.login),
    payslip: yesNo(r.payslip),
  }),
  toApi: (f) => ({
    name: String(f.name || "").trim(),
    mobile: String(f.mobile || "").trim(),
    designationId: spareLookups.designation[f.designation],
    siteLocationId: spareLookups.site[`${f.branch}|${f.siteLocation}`],
    login: f.login === "True",
    payslip: f.payslip === "True",
  }),
});
