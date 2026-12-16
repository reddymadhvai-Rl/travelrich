import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UserRound, Phone, IdCard, Briefcase, History, PhoneCall, Landmark, ClipboardCheck, Package } from "lucide-react";
import EntryForm from "../../components/EntryForm";
import { toast } from "../../components/Toast";
import { useStore, driverStore } from "../../redux/stores/masterStore";
import { supervisorStore } from "../../redux/stores/teamStore";
import { GENDERS, initialOf, ageOf, toBody, validateDriver } from "../../utils/driverShared";
import { useBloodGroups, useMaritalStatuses, useLicenseTypes } from "../../redux/stores/masterHooks";

/* a saved value stays selectable even if it was later removed from the master */
const keep = (list, v) => (v && !list.includes(v) ? [...list, v] : list);

const LIST = "/profiles";
const USER_ROLES = ["Driver", "Supervisor", "Admin"];
const DUTY_TYPES = ["In Office", "Out Office", "Both"]; // 1 In Office, 2 Out Office, 3 Both
const DRIVER_ONLY = ["drivingLicenceNumber", "drivingLicenceFile", "drivingLicenceType", "drivingLicenceExpiry", "badgeNumber"];
const NEW_REQUIRED = {
  currentDesignation: "Designation",
  profilePhotoFile: "Profile Photo",
  bankName: "Bank Name",
  bankBranch: "Branch Name",
  bankAddress: "Bank Address",
};
const isDriverType = (f) => f.userType === "Driver";
const upper = (key) => (v) => ({ [key]: String(v).toUpperCase() });

/* calendar icon inside every date / month picker on this page */
const CALENDAR_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='18' rx='2'/%3E%3Cpath d='M16 2v4M8 2v4M3 10h18'/%3E%3C/svg%3E";
const DATE_ICON_CSS = `
  .pf .react-datepicker__input-container input {
    padding-right: 60px;
    background-image: url("${CALENDAR_ICON}");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 16px 16px;
  }
  .pf .react-datepicker__close-icon { right: 28px; }
`;

/* Full-page Add / Edit profile  (routes: /profiles/new, /profiles/:id/edit) – the Dinesh Travels Employee Bio-Data form.
   "User Role" (Driver / Supervisor) is the first field of 1. Personal Details; driving licence fields are optional for supervisors.
   Drivers are kept in driverStore, supervisors in teamStore.js. */
export default function ProfileForm() {
  const { id } = useParams();
  const editId = id ?? null;
  const nav = useNavigate();
  const drivers = useStore(driverStore);

  const supervisors = useStore(supervisorStore);
  /* supervisors and admins are kept in supervisorStore (ids SV-001 / AD-001) */
  const isSupEdit = editId !== null && supervisors.some((x) => x.id === editId);
  const current = editId === null ? null : isSupEdit ? supervisors.find((x) => x.id === editId) : drivers.find((d) => String(d.id) === String(editId));
  const editType = isSupEdit ? (current?.userType || "Supervisor") : "Driver";

  /* selected User Role: driving licence fields are mandatory for drivers only;
     Duty Type and Password are not mandatory for an Admin (password is also optional when editing – blank keeps the current one) */
  const [roleChoice, setRoleChoice] = useState<any>(null);
  const role = roleChoice ?? editType;
  const licenceRequired = role === "Driver";
  const dutyRequired = role !== "Admin";
  const passwordRequired = role !== "Admin" && editId === null;

  /* "Present address same as permanent" check box. Until it is clicked, a saved profile with two equal addresses shows it ticked. */
  const [sameChoice, setSameChoice] = useState<any>(null);
  const sameAddress = sameChoice ?? Boolean(current?.permanentAddress && current.permanentAddress === current.presentAddress);
  const pageRef = useRef<any>(null);

  /* ticking copies the permanent address into the Present Address box; unticking clears it */
  const toggleSame = (checked) => {
    const box = (ph) => pageRef.current?.querySelector(`textarea[placeholder="${ph}"]`);
    const from = box("Enter permanent address"), to = box("Enter present address");
    if (from && to) {
      /* set the value the way typing does, so EntryForm saves it in its own state */
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(to, checked ? from.value : "");
      to.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setSameChoice(checked); // keep this after the event above
  };

  const bloodGroups = useBloodGroups();
  const maritalStatuses = useMaritalStatuses();
  const licenseTypes = useLicenseTypes();
  const sections = useMemo(() => [
    {
      icon: UserRound, title: "1. Personal Details", fields: [
        {
          key: "userType", label: "User Role", required: true, type: "select", options: () => (editId === null ? USER_ROLES : [editType]), placeholder: "Select user role",
          onChange: (v) => { setRoleChoice(v); return {}; }
        },
        { key: "currentDesignation", label: "Designation", required: true, placeholder: "Enter designation" },
        { key: "name", label: (f) => `${f.userType || "Driver"} Full Name`, required: true, placeholder: "Enter surname and name" },
        { key: "profilePhotoFile", label: "Profile Photo", required: true, type: "file", accept: ".jpg,.jpeg,.png", hint: "JPG or PNG" },

        {
          key: "dutyType", label: "Duty Type", required: dutyRequired, type: "select", options: DUTY_TYPES, placeholder: "Select duty type",
          hint: dutyRequired ? "In Office, Out Office or Both" : "Not mandatory for Admin"
        },
        {
          key: "password", label: "Password", required: passwordRequired, type: "password", placeholder: editId === null ? "Enter password (min 6 characters)" : "Leave blank to keep the current password",
          hint: role === "Admin" ? "Not mandatory for Admin" : editId === null ? "Used to log in" : "Leave blank to keep the current password"
        }, { key: "dateOfBirth", label: "Date of Birth", required: true, type: "date", maxDate: () => new Date().toISOString().slice(0, 10), onChange: (v) => ({ age: ageOf(v) }) },
        { key: "age", label: "Age", required: true, compute: (f) => ageOf(f.dateOfBirth) },
        { key: "gender", label: "Gender", required: true, type: "select", options: GENDERS },
        { key: "bloodGroup", label: "Blood Group", required: true, type: "select", options: (f) => keep(bloodGroups, f.bloodGroup) },
        { key: "maritalStatus", label: "Marital Status", required: true, type: "select", options: (f) => keep(maritalStatuses, f.maritalStatus) },
        { key: "fatherSpouseName", label: "Father's / Spouse's Name", required: true, placeholder: "Enter father's or spouse's name" },
        { key: "nationality", label: "Nationality", required: true, placeholder: "Enter nationality" },
        { key: "religion", label: "Religion", required: true, placeholder: "Enter religion" },
      ]
    },
    {
      icon: Phone, title: "2. Contact Details", fields: [
        { key: "mobileNumber", label: "Contact Number", type: "tel", required: true, placeholder: "Enter 10 digit contact number" },
        { key: "alternateNumber", label: "Alternate Contact Number", required: false, type: "tel", placeholder: "Enter alternate contact number" },
        { key: "email", label: "Email ID", type: "email", placeholder: "name@example.com", hint: "Not mandatory" },
        {
          key: "permanentAddress", label: "Permanent Address", required: true, type: "textarea", rows: 3, span: 2, placeholder: "Enter permanent address",
          /* while ticked, typing here also updates Present Address */
          onChange: (v) => (sameAddress ? { presentAddress: v } : {}),
          hint: (
            <label style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontWeight: 400, cursor: "pointer" }}>
              <input type="checkbox" checked={sameAddress} onChange={(e) => toggleSame(e.target.checked)}
                style={{ width: 16, height: 16, minHeight: 0, margin: 0, padding: 0 }} />
              Present address is same as permanent address
            </label>
          )
        },
        {
          key: "presentAddress", label: "Present Address", required: true, type: "textarea", rows: 3, span: 2, placeholder: "Enter present address",
          /* editing Present Address by hand unticks the box */
          onChange: () => { if (sameAddress) setSameChoice(false); return {}; },
          hint: "If same as permanent address, no need to provide separate proof; if different, attach an Electricity/Gas Bill."
        },
        { key: "addressProofFile", label: "Present Address Proof (Electricity/Gas Bill)", required: true, type: "file", accept: ".pdf,.jpg,.jpeg,.png", visible: () => !sameAddress },
      ]
    },
    {
      icon: IdCard, title: "3. Identification Details", fields: [
        { key: "aadhaarNumber", label: "Aadhaar Number", required: true, placeholder: "Enter 12 digit Aadhaar number", maxLength: 12 },
        { key: "aadhaarFile", label: "Aadhaar Document", required: true, type: "file" },
        { key: "panNumber", label: "PAN Number", required: true, placeholder: "e.g. ABCDE1234F", maxLength: 10, onChange: upper("panNumber") },
        { key: "panFile", label: "PAN Document", required: true, type: "file" },
        { key: "drivingLicenceNumber", label: "Driving Licence Number", required: licenceRequired, placeholder: "Enter driving licence number", onChange: upper("drivingLicenceNumber") },
        { key: "drivingLicenceFile", label: "Driving Licence Document", required: licenceRequired, type: "file" },
        { key: "drivingLicenceType", label: "Driving Licence Type", required: licenceRequired, type: "select", options: (f) => keep(licenseTypes, f.drivingLicenceType) },
        { key: "drivingLicenceExpiry", label: "Driving Licence Expiry Date", required: licenceRequired, type: "date", hint: "For Transport & Non Transport, as applicable" },
        { key: "badgeNumber", label: "Badge Number", required: false, placeholder: "Enter badge number", visible: isDriverType },
      ]
    },
    {
      icon: Landmark, title: "4. Account Details", fields: [
        { key: "accountNumber", label: "Account Number", required: true, placeholder: "Enter account number" },
        { key: "accountHolderName", label: "Name of the Account Holder", required: true, placeholder: "Enter name as in bank records" },
        { key: "ifscCode", label: "IFSC Code", required: true, placeholder: "e.g. SBIN0001234", maxLength: 11, onChange: upper("ifscCode") },
        { key: "micrCode", label: "MICR Code", required: false, placeholder: "Enter 9 digit MICR code", maxLength: 9 },
        { key: "bankName", label: "Bank Name", required: true, placeholder: "Enter bank name" },
        { key: "bankBranch", label: "Branch Name", required: true, placeholder: "Enter branch name" },
        { key: "bankProofFile", label: "Cancelled Cheque / Bank Passbook Front Page", required: true, type: "file" },
        { key: "uanNumber", label: "UAN Number", required: false, placeholder: "Enter 12 digit UAN number", maxLength: 12 },
        { key: "pfNumber", label: "PF Number", required: false, placeholder: "Enter PF number", onChange: upper("pfNumber") },
        { key: "esiNumber", label: "ESI Number", required: false, placeholder: "Enter ESI number" },
        { key: "bankAddress", label: "Bank Address", required: true, type: "textarea", rows: 3, span: 4, placeholder: "Enter bank address" },

      ]
    },
    {
      icon: Briefcase, title: "5. Job Details", fields: [
        { key: "dateOfJoining", label: "Date of Joining", required: true, type: "date" },
        { key: "workLocation", label: "Site / Work Location", required: true, placeholder: "Enter company location" },
        { key: "workingDays", label: "No. of Working Days", required: true, type: "number", placeholder: "Enter number of working days" },
        { key: "salary", label: "Salary (₹)", required: true, type: "number", placeholder: "Enter salary amount" },

      ]
    },
    {
      icon: History, title: "6. Previous Work Experience", fields: [
        { key: "previousCompany", label: "Previous Organisation Name", required: true, placeholder: "Enter previous organisation name" },
        { key: "designation", label: "Designation", required: true, placeholder: "Enter designation" },
        { key: "periodOfService", label: "Period of Service", required: true, placeholder: "e.g. 2 years 3 months" },
        { key: "reasonForLeaving", label: "Reason for Leaving", required: true, placeholder: "Enter reason for leaving" },
        { key: "totalExperience", label: "Total Work Experience", required: true, placeholder: "e.g. 5 years" },
      ]
    },
    {
      icon: PhoneCall, title: "7. Emergency Contact Details", fields: [
        { key: "emergencyName", label: "Full Name", required: true, placeholder: "Enter contact person's name" },
        { key: "emergencyRelationship", label: "Relationship", required: true, placeholder: "e.g. Father, Wife" },
        { key: "emergencyContactNumber", label: "Contact Number", required: true, type: "tel", placeholder: "Enter 10 digit contact number" },
        { key: "emergencyAadhaarNumber", label: "Aadhaar Number (ID Proof)", required: true, placeholder: "Enter 12 digit Aadhaar number", maxLength: 12 },
        { key: "emergencyAadhaarFile", label: "Aadhaar ID Proof", required: true, type: "file" },
        { key: "emergencyAddress", label: "Address", required: true, type: "textarea", rows: 3, span: 6, placeholder: "Enter address" },
      ]
    },
    {
      icon: ClipboardCheck, title: "8. Onboarding", fields: [
        { key: "inductionDate", label: "Date of Induction", required: true, type: "date", hint: "Name & designation of authorised person" },
        { key: "authorisedPerson", label: "Authorised Person Name ", required: true, placeholder: "Enter name and designation" },
        { key: "authorisedPerson", label: "Designation", required: true, placeholder: "Enter name and designation" },
        { key: "approvedDate", label: "Approved Date", required: true, type: "date" },
        { key: "approvedBy", label: "Approved By", required: true, placeholder: "Enter name" },
      ]
    },
    {
      icon: Package, title: "9. Office Kit", fields: [
        { key: "uniformHandoverDate", label: "Uniform (2 pairs) – Date of Handover", required: true, type: "date" },
        { key: "idCardHandoverDate", label: "ID Card – Date of Handover", required: true, type: "date" },
        { key: "medicalCertificateFile", label: "Medical Certificate", required: false, type: "file", hint: "Validity: 6/12 months" },
        { key: "policeVerificationFile", label: "Police Verification Certificate", required: false, type: "file", hint: "Validity: 1 year" },
        { key: "status", label: "Status", required: true, type: "select", options: ["Active", "Inactive"] },

      ]
    },
  ], [editId, editType, sameAddress, licenceRequired, dutyRequired, passwordRequired, role, bloodGroups.join(), maritalStatuses.join(), licenseTypes.join()]); // eslint-disable-line

  /* supervisors keep their uploaded files as lists already, so they skip initialOf's file conversion */
  const initial = useMemo(() => {
    /* fields that initialOf() may not know about yet */
    const extra = {
      currentDesignation: current?.currentDesignation ?? "",
      dutyType: current?.dutyType ?? "",
      password: "", // the saved password is never shown – leave blank to keep it
      /* same empty value as the other file fields */
      profilePhotoFile: current?.profilePhotoFile ?? initialOf(null).aadhaarFile,
      uanNumber: current?.uanNumber ?? "",
      pfNumber: current?.pfNumber ?? "",
      esiNumber: current?.esiNumber ?? "",
      bankName: current?.bankName ?? "",
      bankBranch: current?.bankBranch ?? "",
      /* old records have one combined value: show it in Bank Address */
      bankAddress: current?.bankAddress ?? current?.bankNameBranchAddress ?? "",
    };
    if (!current) return { ...initialOf(null), ...extra, userType: "Driver" };
    if (!isSupEdit) return { ...initialOf(current), ...extra, userType: "Driver" };
    const base = initialOf(null);
    return { ...base, ...Object.fromEntries(Object.keys(base).map((k) => [k, current[k] ?? base[k]])), ...extra, userType: current.userType || "Supervisor", age: ageOf(current.dateOfBirth) };
  }, [current, isSupEdit]);

  /* contact number / Aadhaar must be unique across every profile */
  const validate = (f) => {
    const others = [...drivers.filter((x) => String(x.id) !== String(editId)), ...supervisors.filter((x) => x.id !== editId)];
    const errs: any = validateDriver(f, others);
    if (f.userType !== "Driver") DRIVER_ONLY.forEach((k) => { errs[k] = ""; });

    /* Duty Type + Password: required for Driver / Supervisor, optional for Admin */
    const admin = f.userType === "Admin";
    errs.dutyType = !f.dutyType ? (admin ? "" : "Duty Type is required") : DUTY_TYPES.includes(f.dutyType) ? "" : "Select In Office, Out Office or Both";
    const pw = String(f.password ?? "");
    errs.password = pw
      ? (/\s/.test(pw) ? "Password cannot contain spaces" : pw.length < 6 ? "Password must be at least 6 characters" : pw.length > 50 ? "Password cannot exceed 50 characters" : "")
      : (admin || editId !== null ? "" : "Password is required");

    if (sameAddress) {
      errs.presentAddress = "";
      errs.addressProofFile = "";
    }

    if (!String(f.micrCode ?? "").trim()) errs.micrCode = ""; // optional
    errs.bankNameBranchAddress = ""; // replaced by three separate fields
    Object.entries(NEW_REQUIRED).forEach(([k, label]) => {
      errs[k] = String(f[k] ?? "").trim() ? "" : `${label} is required`;
    });

    const days = Number(f.workingDays);
    errs.workingDays = Number.isInteger(days) && days >= 1 && days <= 31 ? "" : "Enter working days between 1 and 31";
    return errs;
  };

  const onSubmit = async (d) => {
    const { userType, ...rest } = d;
    if (sameAddress) rest.presentAddress = rest.permanentAddress;
    if (!rest.password) delete rest.password; // blank = keep the current password (or none for an Admin)

    /* keep the old combined value filled for existing lists / API */
    rest.bankNameBranchAddress = [rest.bankName, rest.bankBranch, rest.bankAddress]
      .map((v) => String(v ?? "").trim()).filter(Boolean).join(", ");

    if (userType === "Supervisor" || userType === "Admin") {
      if (isSupEdit) {
        supervisorStore.set((l) => l.map((x) => (x.id === editId ? { ...x, ...rest, userType } : x)));
      } else {
        const prefix = userType === "Admin" ? "AD" : "SV";
        const max = supervisors.filter((x) => String(x.id).startsWith(prefix)).reduce((m, x) => Math.max(m, Number(String(x.id).replace(/\D/g, "")) || 0), 0);
        supervisorStore.set((l) => [...l, { ...rest, userType, id: `${prefix}-${String(max + 1).padStart(3, "0")}` }]);
      }
      nav(LIST, { state: { toast: `${userType} ${isSupEdit ? "updated" : "added"} successfully` } });
      return;
    }
    const body = toBody(rest);
    if (editId === null) driverStore.add(body); else driverStore.update(editId, body);
    nav(LIST, { state: { toast: editId === null ? "Driver added successfully" : "Driver updated successfully" } });
  };

  /* editing: wait until the driver is here, so the form opens filled in */
  if (editId !== null && !current) {
    return <div className="zpage"><div className="zcard vf-empty">Profile not found. <button className="zbtn" onClick={() => nav(LIST)}>Back to Profiles</button></div></div>;
  }

  return (
    <div className="pf" ref={pageRef}>
      <style>{DATE_ICON_CSS}</style>
      <EntryForm
        key={editId ?? "new"}
        title={editId === null ? "Add Profile" : "Edit Profile"}
        idLine={editId === null ? "Profile details & documents" : `Update details of ${current?.name || "the profile"}`}
        listPath={LIST} manageLabel="Manage Profiles" saveLabel={editId === null ? "Save Profile" : "Update Profile"}
        uniform sections={sections} initial={initial} validate={validate} onSubmit={onSubmit}
      />
    </div>
  );
}