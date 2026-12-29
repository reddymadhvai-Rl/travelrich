import { nameTypingError } from "../../common/validation";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UserRound, Phone, IdCard, Briefcase, History, PhoneCall, Landmark, ClipboardCheck, Package } from "lucide-react";
import EntryForm from "../../components/EntryForm";
import { useStore, driverStore } from "../../redux/stores/masterStore";
import { GENDERS, WORKING_DAYS, initialOf, ageOf, toBody, validateDriver } from "../../utils/driverShared";
import { useBloodGroups, useMaritalStatuses, useLicenseTypes } from "../../redux/stores/masterHooks";

/* a saved value stays selectable even if it was later removed from the master */
const keep = (list, v) => (v && !list.includes(v) ? [...list, v] : list);

const LIST = "/drivers";
const upper = (key) => (v) => ({ [key]: String(v).toUpperCase() });

/* Full-page Add / Edit driver  (routes: /drivers/new, /drivers/:id/edit) – laid out like the Dinesh Travels Employee Bio-Data form */
export default function DriverForm() {
  const { id } = useParams();
  const editId = id ?? null;
  const nav = useNavigate();
  const drivers = useStore(driverStore);

  const current = editId !== null ? drivers.find((d) => String(d.id) === String(editId)) : null;

  const bloodGroups = useBloodGroups();
  const maritalStatuses = useMaritalStatuses();
  const licenseTypes = useLicenseTypes();
  const sections = useMemo(() => [
    { icon: UserRound, title: "1. Personal Details", fields: [
      { key: "name", label: "Driver Full Name ", required: true, placeholder: "Enter surname and name", liveError: (v) => nameTypingError(v, "Driver Full Name") },
      { key: "dateOfBirth", label: "Date of Birth", required: true, type: "date", maxDate: () => new Date().toISOString().slice(0, 10), onChange: (v) => ({ age: ageOf(v) }) },
      { key: "age", label: "Age", compute: (f) => ageOf(f.dateOfBirth) },
      { key: "gender", label: "Gender", required: true, type: "select", options: GENDERS },
      { key: "bloodGroup", label: "Blood Group", required: true, type: "select", options: (f) => keep(bloodGroups, f.bloodGroup) },
      { key: "maritalStatus", label: "Marital Status", required: true, type: "select", options: (f) => keep(maritalStatuses, f.maritalStatus) },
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
      { key: "drivingLicenceNumber", label: "Driving Licence Number", required: true, placeholder: "Enter driving licence number", onChange: upper("drivingLicenceNumber") },
      { key: "drivingLicenceFile", label: "Driving Licence Document", required: true, type: "file" },
      { key: "drivingLicenceType", label: "Driving Licence Type", required: true, type: "select", options: (f) => keep(licenseTypes, f.drivingLicenceType) },
      { key: "drivingLicenceExpiry", label: "Driving Licence Expiry Date", required: true, type: "date", hint: "For Transport & Non Transport, as applicable" },
      { key: "badgeNumber", label: "Badge Number", required: true, placeholder: "Enter badge number" },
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
      { key: "periodOfService", label: "Period of Service", required: true, placeholder: "e.g. 2 years, 2.5 yrs, 2/6 years" },
      { key: "reasonForLeaving", label: "Reason for Leaving", required: true, placeholder: "Enter reason for leaving" },
      { key: "totalExperience", label: "Total Work Experience", required: true, placeholder: "e.g. 5 years, 5.5 yrs, 5/6 years" },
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
  ], [bloodGroups.join(), maritalStatuses.join(), licenseTypes.join()]); // eslint-disable-line

  const initial = useMemo(() => initialOf(current), [current]);
  const validate = (f) => validateDriver(f, drivers.filter((x) => String(x.id) !== String(editId)));

  const onSubmit = async (d) => {
    const body = toBody(d);
    if (editId === null) driverStore.add(body); else driverStore.update(editId, body);
    nav(LIST, { state: { toast: editId === null ? "Driver added successfully" : "Driver updated successfully" } });
  };

  /* editing: wait until the driver is here, so the form opens filled in */
  if (editId !== null && !current) {
    return <div className="zpage"><div className="zcard vf-empty">Driver not found. <button className="zbtn" onClick={() => nav(LIST)}>Back to Drivers</button></div></div>;
  }

  return (
    <EntryForm
      key={editId ?? "new"}
      title={editId === null ? "Add Driver" : "Edit Driver"}
      idLine={editId === null ? "Driver profile details & documents" : `Update details of ${current?.name || "the driver"}`}
      listPath={LIST} manageLabel="Manage Drivers" saveLabel={editId === null ? "Save Driver" : "Update Driver"}
      uniform sections={sections} initial={initial} validate={validate} onSubmit={onSubmit}
    />
  );
}