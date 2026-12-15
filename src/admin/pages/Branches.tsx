import { Building2, Hash, MapPin, UserRound, Phone, Mail, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vBranchName, vBranchCode, vCity, vOptEmail, vContactName, vMobile10, vMaxLen, vOneOf } from "../../common/validation";
import { branchStore, useStates } from "../../redux/stores/masterStore";

const STATUS = ["Active", "Inactive"];
const statusField = { key: "status", label: "Status", type: "select", options: STATUS, default: "Active", half: true };
const statusCol = { key: "status", label: "Status", icon: Activity, badge: true };

/* Branches – same layout as States (DataPage) */
export default function BranchesPage() {
  const stateNames = useStates();
  const validate = (form, editId, all) => ({
    name: vBranchName(form.name) || (all.some((x) => x.id !== editId && String(x.name).trim().toLowerCase() === String(form.name).trim().toLowerCase()) ? "A branch with this name already exists" : ""),
    code: vBranchCode(form.code) || (String(form.code || "").trim() && all.some((x) => x.id !== editId && String(x.code || "").trim().toLowerCase() === String(form.code).trim().toLowerCase()) ? "A branch with this code already exists" : ""),
    city: vCity(form.city),
    state: form.state && !stateNames.includes(form.state) ? "Select a state from the list" : "",
    email: vOptEmail(form.email),
    contactName: vContactName(form.contactName),
    contactMobile: vMobile10(form.contactMobile),
    address: vMaxLen(form.address, 250, "Address"),
    status: vOneOf(form.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Branches" singular="Branch" idPrefix="BR" store={branchStore} validate={validate} noDuplicate listKeys={["id", "name", "code", "city", "state", "contactName", "contactMobile", "email", "status"]} statusFilter={["Active", "Inactive"]}
      subtitle="Branches used on vehicles and across the app"
      tabs={[{ label: "All Branches", icon: Building2 }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Branch Name", icon: Building2, primary: true },
        { key: "code", label: "Code", icon: Hash },
        { key: "city", label: "City", icon: MapPin },
        { key: "state", label: "State", icon: MapPin },
        { key: "contactName", label: "Contact Name", icon: UserRound },
        { key: "contactMobile", label: "Contact Mobile", icon: Phone },
        { key: "email", label: "Email", icon: Mail },
        { key: "address", label: "Address", icon: MapPin },
        statusCol,
      ]}
      fields={[
        { key: "name", label: "Branch Name", required: true, half: true },
        { key: "code", label: "Branch Code", placeholder: "HYD", half: true, autofill: (v) => ({ code: String(v).toUpperCase() }) },
        { key: "city", label: "City", half: true },
        { key: "state", label: "State", type: "select", options: stateNames, placeholder: "Select state", half: true, noFilter: true },
        { key: "email", label: "Email", type: "email", placeholder: "branch@company.com", half: true },
        { key: "contactName", label: "Contact Name", required: true, placeholder: "Enter contact person name", half: true },
        { key: "contactMobile", label: "Contact Mobile", type: "tel", required: true, placeholder: "Enter 10 digit mobile number", half: true },
        statusField,
        { key: "address", label: "Address", type: "textarea", rows: 3,  placeholder: "Enter branch address" },
      ]}
    />
  );
}
