import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { getEmployeeById, clearSelectedEmployee } from "../slices/employeeSlice";
import { useBloodGroups, useMaritalStatuses, useLicenseTypes, useMasterRows } from "./masterHooks";
import { ageOf } from "../../utils/driverShared";
import { branchStore, ensureBranches } from "./branchStore";

/* the Master Data name of a branch; else the server name, else its id */
export const branchLabel = (r: any) => branchStore.get().find((b) => String(b.id) === String(r?.branchId))?.name || r?.branchName || (r?.branchId ? `Branch #${r.branchId}` : "");

const MASTERS = ["siteLocation", "licenseTypes", "bloodGroups", "maritalStatuses"];

/* One employee for the Edit and View pages: { raw, values, error }.
   `values` stays null until the record and the master lists (ids -> names) have arrived. */
export function useEmployee(id: string | null) {
  const dispatch = useAppDispatch();
  const { selected, selectedId, selectedError } = useAppSelector((st) => st.employee);
  useBloodGroups(); useMaritalStatuses(); useLicenseTypes(); useMasterRows("siteLocation"); // loads the lists
  /* wait for the branches too: the form reads its values only once */
  const [branchesReady, setBranchesReady] = useState(false);
  useEffect(() => { ensureBranches().finally(() => setBranchesReady(true)); }, []);
  const masters = useAppSelector((st: any) => st);

  useEffect(() => {
    if (id === null) return;
    dispatch(getEmployeeById(id));
    return () => { dispatch(clearSelectedEmployee()); };
  }, [id, dispatch]);

  const current = id !== null && selectedId === id;
  const record = current ? selected : null;
  const error = current ? selectedError : "";

  const ready = branchesReady && MASTERS.every((m) => masters[m].loaded || masters[m].error);
  if (!record || !ready) return { raw: record?.raw, values: null, error };

  const r = record.raw;
  const nameOf = (master: string, key: string, rowId: any) => masters[master].items.find((x: any) => String(x.id) === String(rowId))?.[key] || "";
  const textOf = (v: any, key: string) => (typeof v === "string" ? v : v?.[key] || "");
  const site = masters.siteLocation.items.find((x: any) => String(x.id) === String(r.siteLocationId));
  /* bank "Branch Name": what was saved as "branchName" (also when it is the same word as the office branch) */
  const bankBranch = r.bankBranch || r.bankBranchName || r.branchName || "";
  const values = {
    branch: branchLabel(r.branchId ? r : site) || r.officeBranchName || "",
    ...record.form,
    bankBranch,
    age: ageOf(record.form.dateOfBirth),
    currentDesignation: r.designationName || textOf(r.designation, "name"),
    bloodGroup: textOf(r.bloodGroup, "bloodGroup") || nameOf("bloodGroups", "bloodGroup", r.bloodGroupId),
    maritalStatus: textOf(r.maritalStatus, "maritalStatus") || nameOf("maritalStatuses", "maritalStatus", r.maritalStatusId),
    drivingLicenceType: textOf(r.licenceType, "name") || nameOf("licenseTypes", "name", r.licenceTypeId),
    workLocation: r.siteLocationName || nameOf("siteLocation", "siteLocationName", r.siteLocationId),
  };
  return { raw: r, values, error };
}
