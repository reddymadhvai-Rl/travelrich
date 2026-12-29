import { Building2, Hash, MapPin, UserRound, Phone, Mail, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vBranchName, vBranchCode, vOptEmail, vContactName, vMobile10, vMaxLen, vOneOf } from "../../common/validation";
import { useEffect } from "react";
import { useStore } from "../../redux/stores/masterStore";
import { branchesApi, stateOptions, loadStates } from "../../redux/stores/branchStore";

const STATUS = ["Active", "Inactive"];
const statusField = { key: "status", label: "Status", type: "select", options: STATUS, default: "Active", half: true };
const statusCol = { key: "status", label: "Status", icon: Activity, badge: true };

/* Branches – same layout as States (DataPage) */
export default function BranchesPage() {
  const stateNames: string[] = useStore(stateOptions).filter((s) => s.status !== "Inactive").map((s) => s.name);
  useEffect(() => { loadStates(); }, []);
  const validate = (form, editId, all) => ({
    name: vBranchName(form.name) || (all.some((x) => x.id !== editId && String(x.name).trim().toLowerCase() === String(form.name).trim().toLowerCase()) ? "A branch with this name already exists" : ""),
    code: vBranchCode(form.code) || (String(form.code || "").trim() && all.some((x) => x.id !== editId && String(x.code || "").trim().toLowerCase() === String(form.code).trim().toLowerCase()) ? "A branch with this code already exists" : ""),
    state: form.state && !stateNames.includes(form.state) && !all.some((x) => x.id === editId && x.state === form.state) ? "Select a state from the list" : "",
    city: vMaxLen(form.city, 100, "City"),
    email: vOptEmail(form.email),
    contactName: vContactName(form.contactName),
    contactMobile: vMobile10(form.contactMobile),
    address: vMaxLen(form.address, 250, "Address"),
    status: vOneOf(form.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Branches" singular="Branch" idPrefix="BR" master="branches" loadRow={(r) => branchesApi.getById(r.id)} validate={validate} noDuplicate listKeys={["id", "name", "code", "state", "city", "contactName", "contactMobile", "email", "status"]} statusFilter={["Active", "Inactive"]} onlyFilters={["state"]}
      subtitle="Branches used on vehicles and across the app"
      tabs={[{ label: "All Branches", icon: Building2 }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Branch Name", icon: Building2, primary: true },
        { key: "code", label: "Code", icon: Hash },
        { key: "state", label: "State", icon: MapPin },
        { key: "city", label: "City", icon: MapPin },
        { key: "contactName", label: "Contact Name", icon: UserRound },
        { key: "contactMobile", label: "Contact Mobile", icon: Phone },
        { key: "email", label: "Email", icon: Mail },
        { key: "address", label: "Address", icon: MapPin },
        statusCol,
      ]}
      fields={[
        { key: "name", label: "Branch Name", required: true, half: true },
        { key: "code", label: "Branch Code", placeholder: "HYD", half: true, autofill: (v) => ({ code: String(v).toUpperCase() }) },
        { key: "state", label: "State", type: "select", options: stateNames, required: true, placeholder: "Select state", half: true },
        { key: "city", label: "City", placeholder: "Enter city", half: true },
        { key: "contactName", label: "Contact Name", required: true, placeholder: "Enter contact person name", half: true },
        { key: "contactMobile", label: "Contact Mobile", type: "tel", required: true, placeholder: "Enter 10 digit mobile number", half: true },
        { key: "email", label: "Email", type: "email", placeholder: "branch@company.com", half: true },
        statusField,
        { key: "address", label: "Address", type: "textarea", rows: 3,  placeholder: "Enter branch address" },
      ]}
    />
  );
}
