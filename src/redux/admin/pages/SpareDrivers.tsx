import { useEffect } from "react";
import { UserRound, Phone, Briefcase, Building2, MapPinned, KeyRound, ReceiptText } from "lucide-react";
import DataPage from "../../components/DataPage";
import { toast } from "../../components/Toast";
import { vText, vMobile, vSelectReq } from "../../common/validation";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { useBranches, useBranchRows } from "../../redux/stores/branchStore";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getAllEmployees } from "../../redux/slices/employeeSlice";
import { getSpareDriverById } from "../../redux/slices/master/spareDriverSlice";
import { spareLookups } from "../../redux/api/spareDriverApi";

const YES_NO = ["True", "False"];
const unique = (list: any[]) => [...new Set(list.filter(Boolean))] as string[];

/* Employees -> Spare Drivers (API: /admin/spareDrivers) */
export default function SpareDriversPage() {
  const dispatch = useAppDispatch();
  const employees: any[] = useAppSelector((st: any) => st.employee.items);
  const spares: any[] = useAppSelector((st: any) => st.spareDrivers.items);
  const sites: any[] = useMasterRows("siteLocation");
  useEffect(() => { dispatch(getAllEmployees()).unwrap().catch((m) => toast.error(m)); }, [dispatch]);

  /* branches: Master Data -> Branches (same list as Site Locations) */
  const masterBranches: string[] = useBranches();
  const allBranches: any[] = useBranchRows();
  const branchOf = (r: any) => (r.branchId ? allBranches.find((b) => String(b.id) === String(r.branchId))?.name || r.branchName || `Branch #${r.branchId}` : "");
  const branches = [...new Set(masterBranches)];
  /* there is no designation list API yet: take them from the server records */
  const known = [...employees, ...spares];
  const designations = unique(known.map((r) => r.designationName));

  spareLookups.designation = Object.fromEntries(known.filter((r) => r.designationName).map((r) => [r.designationName, r.designationId]));
  spareLookups.site = Object.fromEntries([...spares.map((r) => [`${r.branch}|${r.siteLocation}`, r.siteLocationId]),
    ...sites.map((r) => [`${branchOf(r)}|${r.siteLocationName}`, r.id])]);

  const validate = (f: any) => ({
    name: vText(f.name, "Name", { min: 2, max: 50, re: /^[A-Za-z .]+$/, reMsg: "Name can contain only letters, spaces and dots" }),
    mobile: vMobile(f.mobile),
    designation: vSelectReq(f.designation, "Designation"),
    branch: vSelectReq(f.branch, "Branch"),
    siteLocation: vSelectReq(f.siteLocation, "Site location"),
  });

  return (
    <DataPage
      title="Spare Drivers" singular="Spare Driver" idPrefix="SD" master="spareDrivers" validate={validate} noDuplicate noFilter
      loadRow={(r) => dispatch(getSpareDriverById(r.id)).unwrap().catch((message) => { throw { response: { data: { message } } }; })}
      subtitle="Spare drivers by branch and site location"
      tabs={[{ label: "All Spare Drivers", icon: UserRound }]}
      listKeys={["id", "name", "mobile", "designation", "branch", "siteLocation", "login", "payslip"]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Name", icon: UserRound, primary: true },
        { key: "mobile", label: "Mobile", icon: Phone },
        { key: "designation", label: "Designation", icon: Briefcase },
        { key: "branch", label: "Branch", icon: Building2 },
        { key: "siteLocation", label: "Site Location", icon: MapPinned },
        { key: "login", label: "Login", icon: KeyRound },
        { key: "payslip", label: "Payslip", icon: ReceiptText },
      ]}
      fields={[
        { key: "name", label: "Name", required: true, maxLength: 50 },
        { key: "mobile", label: "Mobile", type: "tel", required: true, maxLength: 10 },
        { key: "designation", label: "Designation", type: "select", options: designations, required: true },
        { key: "branch", label: "Branch", type: "select", options: branches, required: true, autofill: () => ({ siteLocation: "" }) },
        { key: "siteLocation", label: "Site Location", type: "select", required: true, options: [],
          optionsFn: (form: any) => sites.filter((r) => branchOf(r) === form.branch).map((r) => r.siteLocationName) },
        { key: "login", label: "Login", type: "select", options: YES_NO, default: "True", half: true },
        { key: "payslip", label: "Payslip", type: "select", options: YES_NO, default: "True", half: true },
      ]}
    />
  );
}
