import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Building2, CircleCheck, Hourglass, Layers, UserRound, Phone, Mail, Landmark, Paperclip, MapPin, Activity } from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { fetchStates } from "../redux/statesSlice.js";
import { fetchLookups, lookupOf } from "../redux/lookupsSlice.js";
import { fetchCompanies, createCompany, updateCompany, deleteCompany } from "../redux/companiesSlice.js";
import { vText, vPerson, vMobileReq, vOptEmail, vGst, vPan, vPincode, vMaxLen, vCity, vSelectReq, vFile, vOneOf, vUnique } from "../utils/validation.js";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.svg,.webp";
const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);

/* Companies – same layout as States / Branches (DataPage); data comes from redux/companiesSlice.js. API: /admin/companies/list | create | update/:id | delete/:id  (multipart: GST / PAN attachments) */
export default function CompaniesPage() {
  const dispatch = useDispatch();
  const { list: rows, loading, saving } = useSelector((s) => s.companies);
  const states = useSelector((s) => s.states.list);
  const lookups = useSelector((s) => s.lookups);
  useEffect(() => { if (!states.length) dispatch(fetchStates()); if (!lookups.loaded) dispatch(fetchLookups()); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stateList = states.filter((x) => x.status !== false);
  const types = lookupOf(lookups.companyTypes);
  const [busyId, setBusyId] = useState(null); // row currently being deleted / toggled
  const load = () => dispatch(fetchCompanies()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load companies")));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (thunk, okMsg, failMsg, rowId = null) => {
    setBusyId(rowId);
    try {
      const res = await dispatch(thunk).unwrap();
      toast.success(res?.message || okMsg);
      await load();
      return true;
    } catch (m) { toast.error(msgOf(m, failMsg)); return false; } finally { setBusyId(null); }
  };

  const toBody = (d) => ({
    name: d.name, companyTypeId: types.idOf(d.companyType), contactPerson: d.contactPerson,
    contactNumber: String(d.contactNumber || "").replace(/[\s-]/g, ""), email: d.email,
    gstNumber: d.gstNumber, gstAttachment: d.gstAttachment, panNumber: d.panNumber, panAttachment: d.panAttachment,
    pincode: d.pincode, address: d.address, stateId: stateList.find((x) => x.name === d.state)?.id, city: d.city,
    status: d.status === "Active",
  });

  const remote = {
    rows, loading, saving, busyId, reload: load,
    validate: (f, editId, all) => ({
      name: vText(f.name, "Company name", { min: 2, max: 100, re: /^[A-Za-z0-9][A-Za-z0-9 .,&'()-]*$/, reMsg: "Company name can contain only letters, numbers, spaces and . , & ' ( ) -" })
        || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Company"),
      companyType: vSelectReq(f.companyType, "company type"),
      contactPerson: vPerson(f.contactPerson, "Contact person"),
      contactNumber: vMobileReq(f.contactNumber, "Contact number"),
      email: vOptEmail(f.email),
      gstNumber: vGst(f.gstNumber),
      panNumber: vPan(f.panNumber),
      gstAttachment: vFile(f.gstAttachment, "GST attachment"),
      panAttachment: vFile(f.panAttachment, "PAN attachment"),
      pincode: vPincode(f.pincode),
      address: vText(f.address, "Address", { min: 5, max: 250 }),
      city: vCity(f.city),
      state: f.state && !stateList.some((x) => x.name === f.state) ? "Select a valid state" : "",
      status: vOneOf(f.status, ["Active", "Inactive"]),
    }),
    onSave: (d, editId) => (editId !== null
      ? run(updateCompany({ id: editId, ...toBody(d) }), "Company updated successfully", "Could not update company")
      : run(createCompany(toBody(d)), "Company added successfully", "Could not add company")),
    onDelete: (r) => run(deleteCompany(r.id), "Company deleted successfully", "Could not delete company", r.id),
    onToggle: (r) => run(updateCompany({ id: r.id, ...toBody({ ...r, status: r.status === "Active" ? "Inactive" : "Active" }) }), "Company updated successfully", "Could not update company", r.id),
  };

  return (
    <DataPage
      title="Companies" singular="Company" idPrefix="CO" remote={remote} noDuplicate listKeys={["id", "name", "companyType", "contactPerson", "contactNumber", "status"]}
      subtitle="Company details – contact person, GST / PAN and address"
      tabs={[
        { label: "All Companies", icon: Building2 },
        { label: "Active", icon: CircleCheck, test: (r) => r.status === "Active" },
        { label: "Inactive", icon: Hourglass, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Company Name", icon: Building2, primary: true },
        { key: "companyType", label: "Company Type", icon: Layers },
        { key: "contactPerson", label: "Contact Person", icon: UserRound },
        { key: "contactNumber", label: "Contact Number", icon: Phone },
        { key: "email", label: "Email", icon: Mail },
        { key: "gstNumber", label: "GST Number", icon: Landmark },
        { key: "gstAttachment", label: "GST Attachment", icon: Paperclip, files: true },
        { key: "panAttachment", label: "PAN Attachment", icon: Paperclip, files: true },
        { key: "address", label: "Address", icon: MapPin },
        { key: "city", label: "City", icon: MapPin },
        { key: "state", label: "State", icon: MapPin },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Company Name", required: true, half: true },
        { key: "companyType", label: "Company Type", type: "select", options: types.names, required: true, placeholder: "Select company type", half: true },
        { key: "contactPerson", label: "Contact Person", required: true, half: true },
        { key: "contactNumber", label: "Contact Number", type: "tel", required: true, placeholder: "Enter 10 digit contact number", half: true },
        { key: "email", label: "Email", type: "email", placeholder: "company@example.com", half: true },
        { key: "gstNumber", label: "GST Number", placeholder: "36AABCT1234F1Z5", half: true, autofill: (v) => ({ gstNumber: String(v).toUpperCase() }) },
        { key: "gstAttachment", label: "GST Attachment", type: "file", single: true, accept: ACCEPT, half: true },
        { key: "panNumber", label: "PAN Number", placeholder: "AABCT1234F", half: true, autofill: (v) => ({ panNumber: String(v).toUpperCase() }) },
        { key: "panAttachment", label: "PAN Attachment", type: "file", single: true, accept: ACCEPT, half: true },
        { key: "pincode", label: "Pincode", placeholder: "6 digit pincode", half: true, maxLength: 6 },
        { key: "address", label: "Address", type: "textarea", required: true },
        { key: "city", label: "City", half: true },
        { key: "state", label: "State", type: "select", options: stateList.map((x) => x.name), placeholder: "Select state", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
