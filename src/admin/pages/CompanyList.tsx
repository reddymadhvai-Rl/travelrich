import { Building2, CircleCheck, Hourglass, Layers, UserRound, Phone, Mail, Landmark, Paperclip, MapPin, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vPerson, vMobileReq, vOptEmail, vGst, vPan, vPincode, vMaxLen, vCity, vSelectReq, vFile, vOneOf, vUnique } from "../../common/validation";
import { companyStore, COMPANY_TYPES } from "../../redux/stores/fleetStore";
import { useStates } from "../../redux/stores/masterStore";
import { useCompanyTypes } from "../../redux/stores/masterHooks";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.svg,.webp";

/* Companies – same layout as States / Branches (DataPage) */
export default function CompaniesPage() {
  const stateNames = useStates();
  const companyTypes = useCompanyTypes(COMPANY_TYPES);
  const validate = (f, editId, all) => ({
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
    state: f.state && !stateNames.includes(f.state) ? "Select a valid state" : "",
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Companies" singular="Company" idPrefix="CO" store={companyStore} validate={validate} noDuplicate listKeys={["id", "name", "companyType", "contactPerson", "contactNumber", "status"]}
      subtitle="Company details – contact person, GST / PAN and address"
      tabs={[
        { label: "All Companies", icon: Building2 },
        { label: "Active", icon: CircleCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: Hourglass, test: (r) => r.status === "Inactive" },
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
        { key: "companyType", label: "Company Type", type: "select", options: companyTypes, required: true, placeholder: "Select company type", half: true },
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
        { key: "state", label: "State", type: "select", options: stateNames, placeholder: "Select state", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
