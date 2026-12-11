import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Building2, Hash, MapPin, UserRound, Phone, Mail, Activity } from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { vBranchName, vBranchCode, vCity, vOptEmail, vContactName, vMobile10, vMaxLen, vOneOf } from "../utils/validation.js";
import { fetchStates } from "../redux/statesSlice.js";
import { fetchBranches, createBranch, updateBranch, deleteBranch } from "../redux/branchesSlice.js";

const STATUS = ["Active", "Inactive"];
const statusField = { key: "status", label: "Status", type: "select", options: STATUS, default: "Active", half: true };
const statusCol = { key: "status", label: "Status", icon: Activity, badge: true };

/* Branches – same layout as States (DataPage); data comes from the Branches API. */
export default function BranchesPage() {
  const dispatch = useDispatch();
  const { list, loading, saving } = useSelector((s) => s.branches);
  const states = useSelector((s) => s.states.list);
  useEffect(() => { dispatch(fetchBranches()); if (!states.length) dispatch(fetchStates()); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stateNames = states.filter((x) => x.status !== false).map((x) => x.name);
  const stateOf = (r) => (typeof r.state === "string" ? r.state : r.state?.name) || states.find((x) => x.id === (r.stateId ?? r.state?.id))?.name || "";
  const rows = list.map((r) => ({ ...r, state: stateOf(r) }));
  const msgOf = (m, f) => (typeof m === "string" ? m : f);
  const run = async (thunk, okMsg, failMsg) => {
    try {
      const res = await dispatch(thunk).unwrap();
      toast.success(res?.message || okMsg);
      dispatch(fetchBranches());
      return true;
    } catch (m) { toast.error(msgOf(m, failMsg)); return false; }
  };
  /* API rules: no "state" property (use stateId) and optional fields must be left out when empty */
  const body = (d) => {
    const b = {
      name: d.name, code: String(d.code ?? "").trim(), city: d.city, email: d.email, contactName: d.contactName,
      contactMobile: String(d.contactMobile).replace(/[\s-]/g, ""), address: d.address,
      stateId: states.find((x) => x.name === d.state)?.id, status: d.status === "Active",
    };
    return Object.fromEntries(Object.entries(b).filter(([, v]) => v !== "" && v !== undefined && v !== null));
  };
  const remote = {
    rows, loading, saving,
    validate: (form, editId, all) => ({
      name: vBranchName(form.name) || (all.some((x) => x.id !== editId && String(x.name).trim().toLowerCase() === String(form.name).trim().toLowerCase()) ? "A branch with this name already exists" : ""),
      code: vBranchCode(form.code) || (String(form.code || "").trim() && all.some((x) => x.id !== editId && String(x.code || "").trim().toLowerCase() === String(form.code).trim().toLowerCase()) ? "A branch with this code already exists" : ""),
      city: vCity(form.city),
      state: form.state && !stateNames.includes(form.state) ? "Select a state from the list" : "",
      email: vOptEmail(form.email),
      contactName: vContactName(form.contactName),
      contactMobile: vMobile10(form.contactMobile),
      address: vMaxLen(form.address, 250, "Address"),
      status: vOneOf(form.status, ["Active", "Inactive"]),
    }),
    onSave: (d, editId) => (editId !== null
      ? run(updateBranch({ id: editId, ...body(d) }), "Branch updated successfully", "Could not update branch")
      : run(createBranch(body(d)), "Branch added successfully", "Could not add branch")),
    onDelete: (r) => run(deleteBranch(r.id), "Branch deleted successfully", "Could not delete branch"),
    onToggle: (r) => run(updateBranch({ id: r.id, ...body({ ...r, status: r.status === "Active" ? "Inactive" : "Active" }) }), "Branch updated successfully", "Could not update branch"),
  };
  return (
    <DataPage
      title="Branches" singular="Branch" idPrefix="BR" remote={remote} noDuplicate listKeys={["id", "name", "code", "city", "state", "contactName", "contactMobile", "email", "status"]} statusFilter={["Active", "Inactive"]}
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
