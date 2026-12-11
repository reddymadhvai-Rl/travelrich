import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { UserRound, Phone, IdCard, Briefcase, History, PhoneCall, Landmark, ClipboardCheck, Package } from "lucide-react";
import EntryForm from "../components/EntryForm.jsx";
import PageLoader from "../components/PageLoader.jsx";
import { toast } from "../components/Toast.jsx";
import { fetchDrivers, createDriver, updateDriver } from "../redux/driversSlice.js";
import { useStore } from "../masterStore.js";
import { supervisorStore } from "../teamStore.js";
import { GENDERS, MARITAL, BLOOD_GROUPS, DL_TYPES, WORKING_DAYS, initialOf, ageOf, toBody, validateDriver } from "./driverShared.js";

const LIST = "/profiles";
const USER_TYPES = ["Driver", "Supervisor"];
const DRIVER_ONLY = ["drivingLicenceNumber", "drivingLicenceType", "drivingLicenceExpiry", "badgeNumber"];
const isDriverType = (f) => f.userType === "Driver";
const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);
const upper = (key) => (v) => ({ [key]: String(v).toUpperCase() });

/* Full-page Add / Edit profile  (routes: /profiles/new, /profiles/:id/edit) – the Dinesh Travels Employee Bio-Data form.
   "User Type" (Driver / Supervisor) is the first field of 1. Personal Details; driving licence fields are for drivers only.
   Drivers are saved through the drivers API; supervisors are kept in teamStore.js until a supervisor API exists. */
export default function ProfileForm() {
  const { id } = useParams();
  const editId = id ?? null;
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { list: drivers, loading } = useSelector((s) => s.drivers);
  const [loadedOnce, setLoadedOnce] = useState(false);

  useEffect(() => {
    dispatch(fetchDrivers()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load drivers"))).finally(() => setLoadedOnce(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const supervisors = useStore(supervisorStore);
  const isSupEdit = editId !== null && String(editId).startsWith("SV-");
  const current = editId === null ? null : isSupEdit ? supervisors.find((x) => x.id === editId) : drivers.find((d) => String(d.id) === String(editId));
  const editType = isSupEdit ? "Supervisor" : "Driver";

  const sections = useMemo(() => [
    { icon: UserRound, title: "1. Personal Details", fields: [
      { key: "userType", label: "User Type", required: true, type: "select", options: () => (editId === null ? USER_TYPES : [editType]), placeholder: "Select user type" },
      { key: "name", label: (f) => `${f.userType || "Driver"} Full Name`, required: true, placeholder: "Enter surname and name" },
      { key: "dateOfBirth", label: "Date of Birth", required: true, type: "date", maxDate: () => new Date().toISOString().slice(0, 10), onChange: (v) => ({ age: ageOf(v) }) },
      { key: "age", label: "Age", compute: (f) => ageOf(f.dateOfBirth) },
      { key: "gender", label: "Gender", required: true, type: "select", options: GENDERS },
      { key: "bloodGroup", label: "Blood Group", required: true, type: "select", options: BLOOD_GROUPS },
      { key: "maritalStatus", label: "Marital Status", required: true, type: "select", options: MARITAL },
      { key: "fatherSpouseName", label: "Father's / Spouse's Name", required: true, placeholder: "Enter father's or spouse's name" },
      { key: "nationality", label: "Nationality", required: true, placeholder: "Enter nationality" },
      { key: "religion", label: "Religion", required: true, placeholder: "Enter religion" },
    ] },
    { icon: Phone, title: "2. Contact Details", fields: [
      { key: "mobileNumber", label: "Contact Number", type: "tel", required: true, placeholder: "Enter 10 digit contact number" },
      { key: "alternateNumber", label: "Alternate Contact Number", required: true, type: "tel", placeholder: "Enter alternate contact number" },
      { key: "email", label: "Email ID", type: "email", placeholder: "name@example.com", hint: "Not mandatory" },
      { key: "permanentAddress", label: "Permanent Address", required: true, type: "textarea", rows: 3, span: 2, placeholder: "Enter permanent address" },
      { key: "presentAddress", label: "Present Address", required: true, type: "textarea", rows: 3, span: 2, placeholder: "Enter present address",
        hint: "If same as permanent address, no need to provide separate proof; if different, attach an Electricity/Gas Bill." },
      { key: "addressProofFile", label: "Present Address Proof (Electricity/Gas Bill)", required: true, type: "file", accept: ".pdf,.jpg,.jpeg,.png" },
    ] },
    { icon: IdCard, title: "3. Identification Details", fields: [
      { key: "aadhaarNumber", label: "Aadhaar Number", required: true, placeholder: "Enter 12 digit Aadhaar number", maxLength: 12 },
      { key: "aadhaarFile", label: "Aadhaar Document", required: true, type: "file" },
      { key: "panNumber", label: "PAN Number", required: true, placeholder: "e.g. ABCDE1234F", maxLength: 10, onChange: upper("panNumber") },
      { key: "panFile", label: "PAN Document", required: true, type: "file" },
      { key: "drivingLicenceNumber", label: "Driving Licence Number", required: true, placeholder: "Enter driving licence number", onChange: upper("drivingLicenceNumber"), visible: isDriverType },
      { key: "drivingLicenceFile", label: "Driving Licence Document", required: true, type: "file", visible: isDriverType },
      { key: "drivingLicenceType", label: "Driving Licence Type", required: true, type: "select", options: DL_TYPES, visible: isDriverType },
      { key: "drivingLicenceExpiry", label: "Driving Licence Expiry Date", required: true, type: "date", hint: "For Transport & Non Transport, as applicable", visible: isDriverType },
      { key: "badgeNumber", label: "Badge Number", required: true, placeholder: "Enter badge number", visible: isDriverType },
    ] },
    { icon: Landmark, title: "4. Account Details", fields: [
      { key: "accountNumber", label: "Account Number", required: true, placeholder: "Enter account number" },
      { key: "accountHolderName", label: "Name of the Account Holder", required: true, placeholder: "Enter name as in bank records" },
      { key: "ifscCode", label: "IFSC Code", required: true, placeholder: "e.g. SBIN0001234", maxLength: 11, onChange: upper("ifscCode") },
      { key: "micrCode", label: "MICR Code", required: true, placeholder: "Enter 9 digit MICR code", maxLength: 9 },
      { key: "bankProofFile", label: "Cancelled Cheque / Bank Passbook Front Page", required: true, type: "file" },
      { key: "bankNameBranchAddress", label: "Bank Name & Branch Name & Address", required: true, type: "textarea", rows: 3, span: 4, placeholder: "Enter bank name, branch name and address" },

    ] },
    { icon: Briefcase, title: "5. Job Details", fields: [
      { key: "dateOfJoining", label: "Date of Joining", required: true, type: "date" },
      { key: "workLocation", label: "Site / Work Location", required: true, placeholder: "Enter company location" },
      { key: "workingDays", label: "No. of Working Days", required: true, type: "select", options: WORKING_DAYS },
      { key: "salary", label: "Salary (₹)", required: true, type: "number", placeholder: "Enter salary amount" },
      { key: "status", label: "Status", required: true, type: "select", options: ["Active", "Inactive"] },
    ] },
    { icon: History, title: "6. Previous Work Experience", fields: [
      { key: "previousCompany", label: "Previous Organisation Name", required: true, placeholder: "Enter previous organisation name" },
      { key: "designation", label: "Designation", required: true, placeholder: "Enter designation" },
      { key: "periodOfService", label: "Period of Service", required: true, placeholder: "e.g. 2 years 3 months" },
      { key: "reasonForLeaving", label: "Reason for Leaving", required: true, placeholder: "Enter reason for leaving" },
      { key: "totalExperience", label: "Total Work Experience", required: true, placeholder: "e.g. 5 years" },
    ] },
    { icon: PhoneCall, title: "7. Emergency Contact Details", fields: [
      { key: "emergencyName", label: "Full Name", required: true, placeholder: "Enter contact person's name" },
      { key: "emergencyRelationship", label: "Relationship", required: true, placeholder: "e.g. Father, Wife" },
      { key: "emergencyContactNumber", label: "Contact Number", required: true, type: "tel", placeholder: "Enter 10 digit contact number" },
      { key: "emergencyAadhaarNumber", label: "Aadhaar Number (ID Proof)", required: true, placeholder: "Enter 12 digit Aadhaar number", maxLength: 12 },
      { key: "emergencyAadhaarFile", label: "Aadhaar ID Proof", required: true, type: "file" },
       { key: "emergencyAddress", label: "Address", required: true, type: "textarea", rows: 3, span: 6, placeholder: "Enter address" },
    ] },
    { icon: ClipboardCheck, title: "8. Onboarding", fields: [
      { key: "inductionDate", label: "Date of Induction", required: true, type: "date", hint: "Name & designation of authorised person" },
      { key: "authorisedPerson", label: "Authorised Person Name & Designation", required: true, placeholder: "Enter name and designation" },
      { key: "approvedDate", label: "Approved Date", required: true, type: "date" },
      { key: "approvedBy", label: "Approved By", required: true, placeholder: "Enter name" },
    ] },
    { icon: Package, title: "9. Office Kit", fields: [
      { key: "uniformHandoverDate", label: "Uniform (2 pairs) – Date of Handover", required: true, type: "date" },
      { key: "idCardHandoverDate", label: "ID Card – Date of Handover", required: true, type: "date" },
      { key: "medicalCertificateFile", label: "Medical Certificate", required: true, type: "file", hint: "Validity: 6/12 months" },
      { key: "policeVerificationFile", label: "Police Verification Certificate", required: true, type: "file", hint: "Validity: 1 year" },
    ] },
  ], [editId, editType]);

  /* supervisors keep their uploaded files as lists already, so they skip initialOf's file conversion */
  const initial = useMemo(() => {
    if (!current) return { ...initialOf(null), userType: "Driver" };
    if (!isSupEdit) return { ...initialOf(current), userType: "Driver" };
    const base = initialOf(null);
    return { ...base, ...Object.fromEntries(Object.keys(base).map((k) => [k, current[k] ?? base[k]])), userType: "Supervisor", age: ageOf(current.dateOfBirth) };
  }, [current, isSupEdit]);

  /* contact number / Aadhaar must be unique across every profile */
  const validate = (f) => {
    const others = [...drivers.filter((x) => String(x.id) !== String(editId)), ...supervisors.filter((x) => x.id !== editId)];
    const errs = validateDriver(f, others);
    if (f.userType !== "Driver") DRIVER_ONLY.forEach((k) => { errs[k] = ""; });
    return errs;
  };

  const onSubmit = async (d) => {
    const { userType, ...rest } = d;
    if (userType === "Supervisor") {
      if (isSupEdit) {
        supervisorStore.set((l) => l.map((x) => (x.id === editId ? { ...x, ...rest } : x)));
      } else {
        const max = supervisors.reduce((m, x) => Math.max(m, Number(String(x.id).replace(/\D/g, "")) || 0), 0);
        supervisorStore.set((l) => [...l, { ...rest, id: `SV-${String(max + 1).padStart(3, "0")}` }]);
      }
      nav(LIST, { state: { toast: isSupEdit ? "Supervisor updated successfully" : "Supervisor added successfully" } });
      return;
    }
    const body = toBody(rest);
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
      : <div className="zpage"><div className="zcard vf-empty">Profile not found. <button className="zbtn" onClick={() => nav(LIST)}>Back to Profiles</button></div></div>;
  }

  return (
    <EntryForm
      key={editId ?? "new"}
      title={editId === null ? "Add Profile" : "Edit Profile"}
      idLine={editId === null ? "Profile details & documents" : `Update details of ${current?.name || "the profile"}`}
      listPath={LIST} manageLabel="Manage Profiles" saveLabel={editId === null ? "Save Profile" : "Update Profile"}
      uniform sections={sections} initial={initial} validate={validate} onSubmit={onSubmit}
    />
  );
}