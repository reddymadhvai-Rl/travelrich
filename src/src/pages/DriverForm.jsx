import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { UserRound, Phone, IdCard, Briefcase, History, PhoneCall, Landmark, FileText } from "lucide-react";
import EntryForm from "../components/EntryForm.jsx";
import PageLoader from "../components/PageLoader.jsx";
import { toast } from "../components/Toast.jsx";
import { fetchDrivers, createDriver, updateDriver } from "../redux/driversSlice.js";
import { GENDERS, MARITAL, BLOOD_GROUPS, initialOf, ageOf, toBody, validateDriver } from "./driverShared.js";

const LIST = "/drivers";
const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);
const upper = (key) => (v) => ({ [key]: String(v).toUpperCase() });

/* Full-page Add / Edit driver  (routes: /drivers/new, /drivers/:id/edit) – laid out like the Dinesh Travels Employee Bio-Data form */
export default function DriverForm() {
  const { id } = useParams();
  const editId = id ?? null;
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { list: drivers, loading } = useSelector((s) => s.drivers);
  const [loadedOnce, setLoadedOnce] = useState(false);

  useEffect(() => {
    dispatch(fetchDrivers()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load drivers"))).finally(() => setLoadedOnce(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const current = editId !== null ? drivers.find((d) => String(d.id) === String(editId)) : null;

  const sections = useMemo(() => [
    { icon: UserRound, title: "1. Personal Details", fields: [
      { key: "name", label: "Full Name", required: true, placeholder: "Enter full name" },
      { key: "fatherSpouseName", label: "Father's / Spouse's Name", placeholder: "Enter father's or spouse's name" },
      { key: "dateOfBirth", label: "Date of Birth", type: "date", maxDate: () => new Date().toISOString().slice(0, 10), onChange: (v) => ({ age: ageOf(v) }) },
      { key: "age", label: "Age", compute: (f) => ageOf(f.dateOfBirth) },
      { key: "gender", label: "Gender", type: "select", options: GENDERS },
      { key: "maritalStatus", label: "Marital Status", type: "select", options: MARITAL },
      { key: "bloodGroup", label: "Blood Group", type: "select", options: BLOOD_GROUPS },
      { key: "nationality", label: "Nationality", placeholder: "Enter nationality" },
      { key: "religion", label: "Religion", placeholder: "Enter religion" },
    ] },
    { icon: Phone, title: "2. Contact Details", fields: [
      { key: "mobileNumber", label: "Mobile Number", type: "tel", required: true, placeholder: "Enter 10 digit mobile number" },
      { key: "alternateNumber", label: "Alternate Contact No.", type: "tel", placeholder: "Enter alternate contact number" },
      { key: "email", label: "Email ID", type: "email", placeholder: "name@example.com" },
      { key: "permanentAddress", label: "Permanent Address", type: "textarea", placeholder: "Enter permanent address", span: 2 },
      { key: "presentAddress", label: "Present Address", type: "textarea", placeholder: "Enter present address", span: 2 },
    ] },
    { icon: IdCard, title: "3. Identification Details", fields: [
      { key: "aadhaarNumber", label: "Aadhaar Card No.", placeholder: "Enter 12 digit Aadhaar number" },
      { key: "panNumber", label: "PAN Card No.", placeholder: "e.g. ABCDE1234F", maxLength: 10, onChange: upper("panNumber") },
    ] },
    { icon: Briefcase, title: "4. Job Details", fields: [
      { key: "dateOfJoining", label: "Date of Joining", type: "date" },
      { key: "workLocation", label: "Work Location / Site", placeholder: "Enter work location or site" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ] },
    { icon: History, title: "5. Work Experience (if any)", fields: [
      { key: "previousCompany", label: "Previous Company Name", placeholder: "Enter previous company name" },
      { key: "designation", label: "Designation", placeholder: "Enter designation" },
      { key: "periodOfService", label: "Period of Service", placeholder: "e.g. 2 years 3 months" },
      { key: "reasonForLeaving", label: "Reason for Leaving", placeholder: "Enter reason for leaving" },
    ] },
    { icon: PhoneCall, title: "6. Emergency Contact Details", fields: [
      { key: "emergencyName", label: "Name", placeholder: "Enter contact person's name" },
      { key: "emergencyRelationship", label: "Relationship", placeholder: "e.g. Father, Wife" },
      { key: "emergencyContactNumber", label: "Contact Number", type: "tel", placeholder: "Enter 10 digit contact number" },
      { key: "emergencyAddress", label: "Address", type: "textarea", placeholder: "Enter address", span: 4 },
    ] },
    { icon: Landmark, title: "7. Bank Details (for Salary)", fields: [
      { key: "accountHolderName", label: "Name of Account Holder", placeholder: "Enter name as in bank records" },
      { key: "accountNumber", label: "Account Number", placeholder: "Enter account number" },
      { key: "ifscCode", label: "IFSC Code", placeholder: "e.g. SBIN0001234", maxLength: 11, onChange: upper("ifscCode") },
      { key: "micrCode", label: "MICR Code", placeholder: "Enter 9 digit MICR code", maxLength: 9 },
      { key: "bankName", label: "Bank Name", placeholder: "Enter bank name" },
      { key: "branchName", label: "Branch Name", placeholder: "Enter branch name" },
      { key: "branchAddress", label: "Branch Address", placeholder: "Enter branch address" },
    ] },
    { icon: FileText, title: "8. Declaration", fields: [
      { key: "place", label: "Place", placeholder: "Enter place" },
      { key: "declarationDate", label: "Date", type: "date" },
      { key: "salary", label: "Salary (₹)", type: "number", placeholder: "Enter salary amount" },
    ] },
  ], []);

  const initial = useMemo(() => initialOf(current), [current]);
  const validate = (f) => validateDriver(f, drivers.filter((x) => String(x.id) !== String(editId)));

  const onSubmit = async (d) => {
    const body = toBody(d);
    try {
      const res = await dispatch(editId === null ? createDriver(body) : updateDriver({ id: editId, ...body })).unwrap();
      nav(LIST, { state: { toast: res?.message || (editId === null ? "Driver added successfully" : "Driver updated successfully") } });
    } catch (m) {
      toast.error(msgOf(m, editId === null ? "Could not add driver" : "Could not update driver"));
    }
  };

  /* editing: wait until the driver is here, so the form opens filled in */
  if (editId !== null && !current) {
    return loading || !loadedOnce
      ? <PageLoader />
      : <div className="zpage"><div className="zcard vf-empty">Driver not found. <button className="zbtn" onClick={() => nav(LIST)}>Back to Drivers</button></div></div>;
  }

  return (
    <EntryForm
      key={editId ?? "new"}
      title={editId === null ? "Add Driver" : "Edit Driver"}
      idLine={editId === null ? "Employee bio-data – enter the driver's details" : `Update details of ${current?.name || "the driver"}`}
      listPath={LIST} manageLabel="Manage Drivers" saveLabel={editId === null ? "Save Driver" : "Update Driver"}
      sections={sections} initial={initial} validate={validate} onSubmit={onSubmit}
    />
  );
}
