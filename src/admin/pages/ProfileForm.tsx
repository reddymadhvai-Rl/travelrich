import { localToday } from "../../utils/helpers";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UserRound, Phone, IdCard, Briefcase, History, PhoneCall, Landmark, ClipboardCheck, Package } from "lucide-react";
import EntryForm from "../../components/EntryForm";
import { toast } from "../../components/Toast";
import { GENDERS, initialOf, ageOf, toBody, validateDriver } from "../../utils/driverShared";
import { useBloodGroups, useMaritalStatuses, useLicenseTypes, useMasterRows } from "../../redux/stores/masterHooks";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getAllEmployees, createEmployee, updateEmployee } from "../../redux/slices/employeeSlice";
import { ROLES, DUTY_TYPES } from "../../redux/api/employeeApi";
import { employeeRules, vEmployeeId, nameTypingError } from "../../common/validation";
import { useEmployee, branchLabel } from "../../redux/stores/useEmployee";
import { useBranchRows } from "../../redux/stores/branchStore";

/* a saved value stays selectable even if it was later removed from the master */
const keep = (list, v) => (v && !list.includes(v) ? [...list, v] : list);

const LIST = "/profiles";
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
/* typing limits: digits only / capital letters and digits only */
const onlyDigits = (key, max) => (v) => ({ [key]: String(v).replace(/\D/g, "").slice(0, max) });
const onlyCaps = (key) => (v) => ({ [key]: String(v).toUpperCase().replace(/[^A-Z0-9]/g, "") });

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

  /* "same as permanent" check box: top right of the Present Address field */
  .pf :has(> textarea[placeholder="Enter present address"]) { position: relative; }
  .pf .pf-same {
    position: absolute; top: 0; right: 0; display: flex; align-items: center; gap: 6px;
    margin: 0; font-size: 12px; font-weight: 400; cursor: pointer; white-space: nowrap;
  }

  /* collapsible sections: only the first section is open, the rest open on click */
  .pf [data-pf-head] { cursor: pointer; position: relative; user-select: none; padding-right: 48px; }
  .pf [data-pf-head]::after {
    content: ""; position: absolute; right: 18px; top: 50%; width: 8px; height: 8px;
    border-right: 2px solid #64748b; border-bottom: 2px solid #64748b;
    transform: translateY(-70%) rotate(45deg); transition: transform .2s;
  }
  .pf [data-pf-sec][data-pf-open="true"] > [data-pf-head]::after { transform: translateY(-30%) rotate(225deg); }
  .pf [data-pf-sec][data-pf-open="false"] > [data-pf-body] { display: none !important; }
`;

/* ------------------------------------------------------------------ */
/* Collapsible sections                                                */
/* EntryForm draws every section. This hook finds each section by its  */
/* title, makes the title bar a click-to-open header and hides the     */
/* fields while the section is closed. The fields stay mounted, so     */
/* values and validation are not affected.                             */
/* ------------------------------------------------------------------ */
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();

function findHeading(root: any, title: string) {
  for (const el of Array.from(root.querySelectorAll("*")) as any[]) {
    if (norm(el.textContent) !== title) continue;
    if (Array.from(el.children).some((c: any) => norm(c.textContent) === title)) continue; // want the deepest element
    return el;
  }
  return null;
}

function commonAncestor(els: any[]) {
  let a = els[0].parentElement;
  while (a && !els.every((e) => a.contains(e) && a !== e)) a = a.parentElement;
  return a;
}

function useCollapsibleSections(pageRef: any, titles: string[], saveLabel: string, ready: boolean) {
  const open = useRef<Set<string>>(new Set([titles[0]])); // 1. Personal Details starts open
  const key = titles.join("|");

  useEffect(() => {
    const root = pageRef.current;
    if (!root || !ready) return;

    const apply = () => {
      const heads = titles.map((t) => findHeading(root, t));
      if (heads.some((h) => !h)) return;
      const lca = commonAncestor(heads);
      if (!lca) return;
      heads.forEach((h: any, i) => {
        let sec = h;
        while (sec.parentElement && sec.parentElement !== lca) sec = sec.parentElement;
        if (sec === h) return; // sections drawn as flat siblings are not supported
        const kids = Array.from(sec.children) as any[];
        const head = kids.find((k) => k.contains(h));
        if (!head || kids.length < 2) return;
        sec.dataset.pfSec = "1";
        sec.dataset.pfTitle = titles[i];
        sec.dataset.pfOpen = open.current.has(titles[i]) ? "true" : "false";
        head.dataset.pfHead = "1";
        kids.forEach((k) => { if (k !== head) k.dataset.pfBody = "1"; });
      });
    };

    /* click on a section header opens / closes it */
    const onClick = (e: any) => {
      const head = e.target.closest?.("[data-pf-head]");
      if (head && root.contains(head)) {
        const sec = head.closest("[data-pf-sec]");
        const t = sec?.dataset.pfTitle;
        if (t) {
          if (open.current.has(t)) open.current.delete(t); else open.current.add(t);
          apply();
        }
        return;
      }
      /* pressing Save / Update opens every section so no error stays hidden */
      const btn = e.target.closest?.("button");
      if (btn && norm(btn.textContent).includes(saveLabel)) {
        titles.forEach((t) => open.current.add(t));
        apply();
      }
    };
    const onSubmit = () => { titles.forEach((t) => open.current.add(t)); apply(); };

    root.addEventListener("click", onClick, true);
    root.addEventListener("submit", onSubmit, true);

    /* EntryForm re-renders: apply again (attributes are not observed, so no loop) */
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(apply); });
    mo.observe(root, { childList: true, subtree: true });
    apply();

    return () => {
      root.removeEventListener("click", onClick, true);
      root.removeEventListener("submit", onSubmit, true);
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [key, saveLabel, ready]); // eslint-disable-line
}

/* Full-page Add / Edit profile  (routes: /profiles/new, /profiles/:id/edit) – the Dinesh Travels Employee Bio-Data form.
   "User Role" is the first field of 1. Personal Details; driving licence fields are optional for supervisors.
   Data is loaded and saved through the Employees API (redux/api/employeeApi.ts).
   Only 1. Personal Details is open; sections 2 to 9 are collapsed drop-downs. */
export default function ProfileForm() {
  const { id } = useParams();
  const editId = id ?? null;
  const nav = useNavigate();

  /* editing: load the record from the server */
  const { raw, values: current, error: loadError } = useEmployee(editId);
  const dispatch = useAppDispatch();
  const employees = useAppSelector((st) => st.employee.items); // Designation dropdown and duplicate Employee ID check
  useEffect(() => {
    dispatch(getAllEmployees()).unwrap().catch((m) => toast.error(m));
  }, [dispatch]);
  const editType = current?.userType || "Driver";

  /* there is no designation list API yet: offer the designations the server's employees already have */
  const designations: any[] = useMemo(() => {
    const all = [...employees, raw || {}].filter((e) => e.designationId && e.designationName);
    return [...new Map(all.map((e) => [String(e.designationId), { id: e.designationId, name: e.designationName }])).values()];
  }, [employees, raw]);

  /* selected User Role: driving licence fields are mandatory for drivers only;
     Password is mandatory for every role when adding; on Edit it is shown as ****** and cannot be typed */
  const [roleChoice, setRoleChoice] = useState<any>(null);
  const role = roleChoice ?? editType;
  const licenceRequired = role === "Driver";
  const passwordRequired = editId === null;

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

  /* master rows: the form shows names, the API wants ids */
  const siteRows = useMasterRows("siteLocation");
  const masters = useAppSelector((st: any) => st);
  const idOf = (master, key, name) => masters[master].items.find((r) => String(r[key]) === String(name))?.id ?? "";

  /* branches: only what Master Data -> Branches returns (plus the edited profile's saved branch) */
  const masterBranches: any[] = useBranchRows();
  const branchMap = new Map<string, string>(masterBranches.map((b) => [String(b.id), b.name]));
  const saved: any = raw || {}; // keep the saved profile's branch selectable, even if it is inactive
  if (saved.branchId && !branchMap.has(String(saved.branchId))) branchMap.set(String(saved.branchId), branchLabel(saved));
  const branches = [...new Set(branchMap.values())];
  const inBranch = (r: any, name: string) => branchMap.get(String(r.branchId)) === name;
  const branchIdOf = (name: string) => [...branchMap].find(([, n]) => n === name)?.[0];

  const bloodGroups = useBloodGroups();
  const maritalStatuses = useMaritalStatuses();
  const licenseTypes = useLicenseTypes();
  const sections = useMemo(() => [
    {
      icon: UserRound, title: "1. Personal Details", fields: [
        {
          key: "userType", label: "User Role", required: true, type: "select", options: () => (editId === null ? ROLES : [editType]), placeholder: "Select user role",
          onChange: (v) => { setRoleChoice(v); return {}; }
        },
        { key: "employeeId", label: "Employee ID", required: true, placeholder: "e.g. DNT-002 or EMP-D2", maxLength: 15, hint: "Letters, numbers and hyphens", onChange: (v) => ({ employeeId: String(v).toUpperCase().replace(/[^A-Z0-9-]/g, "") }) },
        { key: "currentDesignation", label: "Designation", required: true, type: "select", options: (f) => keep(designations.map((d) => d.name), f.currentDesignation), placeholder: "Select designation" },
        { key: "name", label: (f) => `${f.userType || "Driver"} Full Name`, required: true, placeholder: "Enter surname and name", liveError: (v, f) => nameTypingError(v, `${f.userType || "Driver"} Full Name`) },
        { key: "profilePhotoFile", label: "Profile Photo", required: true, type: "file", accept: ".jpg,.jpeg,.png", hint: "JPG or PNG" },

        {
          key: "dutyType", label: "Duty Type", required: true, type: "select", options: DUTY_TYPES, placeholder: "Select duty type",
          hint: "In Office, Out Office or Both"
        },
        {
          key: "password", label: "Password", required: passwordRequired, disabled: () => editId !== null, type: "password", placeholder: editId === null ? "Enter password (min 6 characters)" : "******",
          hint: editId === null ? "Used to log in" : "Password cannot be changed here"
        }, { key: "dateOfBirth", label: "Date of Birth", required: true, type: "date", maxDate: () => localToday(), onChange: (v) => ({ age: ageOf(v) }) },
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
        },
        {
          key: "presentAddress", label: "Present Address", required: true, type: "textarea", rows: 3, span: 2, placeholder: "Enter present address",
          /* editing Present Address by hand unticks the box */
          onChange: () => { if (sameAddress) setSameChoice(false); return {}; },
          /* the check box is drawn at the top right of this field (see .pf-same in DATE_ICON_CSS) */
          hint: (
            <>
              <label className="pf-same">
                <input type="checkbox" checked={sameAddress} onChange={(e) => toggleSame(e.target.checked)}
                  style={{ width: 14, height: 14, minHeight: 0, margin: 0, padding: 0 }} />
                Present address is same as permanent address
              </label>
              If same as permanent address, no need to provide separate proof; if different, attach an Electricity/Gas Bill.
            </>
          )
        },
        { key: "addressProofFile", label: "Present Address Proof (Electricity/Gas Bill)", required: true, type: "file", accept: ".pdf,.jpg,.jpeg,.png", visible: () => !sameAddress },
      ]
    },
    {
      icon: IdCard, title: "3. Identification Details", fields: [
        { key: "aadhaarNumber", label: "Aadhaar Number", required: true, placeholder: "Enter 12 digit Aadhaar number", maxLength: 12, onChange: onlyDigits("aadhaarNumber", 12) },
        { key: "aadhaarFile", label: "Aadhaar Document", required: true, type: "file" },
        { key: "panNumber", label: "PAN Number", required: true, placeholder: "e.g. ABCDE1234F", maxLength: 10, onChange: onlyCaps("panNumber") },
        { key: "panFile", label: "PAN Document", required: true, type: "file" },
        { key: "drivingLicenceNumber", label: "Driving Licence Number", required: licenceRequired, placeholder: "e.g. TS0920110012345", maxLength: 15, onChange: (v) => ({ drivingLicenceNumber: String(v).toUpperCase().replace(/[^A-Z0-9]/g, "") }) },
        { key: "drivingLicenceFile", label: "Driving Licence Document", required: licenceRequired, type: "file" },
        { key: "drivingLicenceType", label: "Driving Licence Type", required: licenceRequired, type: "select", options: (f) => keep(licenseTypes, f.drivingLicenceType) },
        { key: "drivingLicenceExpiry", label: "Driving Licence Expiry Date", required: licenceRequired, type: "date", hint: "For Transport & Non Transport, as applicable", minDate: (f) => (f.drivingLicenceExpiry && f.drivingLicenceExpiry < localToday() ? f.drivingLicenceExpiry : localToday()) },
        { key: "badgeNumber", label: "Badge Number", required: false, placeholder: "Enter badge number", visible: isDriverType },
      ]
    },
    {
      icon: Landmark, title: "4. Account Details", fields: [
        { key: "accountNumber", label: "Account Number", required: true, placeholder: "Enter account number", maxLength: 18, onChange: onlyDigits("accountNumber", 18) },
        { key: "accountHolderName", label: "Name of the Account Holder", required: true, placeholder: "Enter name as in bank records" },
        { key: "ifscCode", label: "IFSC Code", required: true, placeholder: "e.g. SBIN0001234", maxLength: 11, onChange: onlyCaps("ifscCode") },
        { key: "micrCode", label: "MICR Code", required: false, placeholder: "Enter 9 digit MICR code", maxLength: 9, onChange: onlyDigits("micrCode", 9) },
        { key: "bankName", label: "Bank Name", required: true, placeholder: "Enter bank name" },
        { key: "bankBranch", label: "Branch Name", required: true, placeholder: "Enter branch name" },
        { key: "bankProofFile", label: "Cancelled Cheque / Bank Passbook Front Page", required: true, type: "file" },
        { key: "uanNumber", label: "UAN Number", required: false, placeholder: "Enter 12 digit UAN number", maxLength: 12, onChange: onlyDigits("uanNumber", 12) },
        { key: "isPfApplicable", label: "Is PF Applicable", required: true, type: "select", options: ["True", "False"], placeholder: "Select True or False" },
        { key: "pfNumber", visible: (f) => f.isPfApplicable === "True", label: "PF Number", required: true, placeholder: "Enter PF number", onChange: upper("pfNumber") },
        { key: "esiNumber", label: "ESI Number", required: false, placeholder: "10 or 17 digits", maxLength: 17, onChange: onlyDigits("esiNumber", 17) },
        { key: "bankAddress", label: "Bank Address", required: true, type: "textarea", rows: 3, span: 4, placeholder: "Enter bank address" },

      ]
    },
    {
      icon: Briefcase, title: "5. Job Details", fields: [
        { key: "dateOfJoining", label: "Date of Joining", required: true, type: "date" },
        {
          key: "branch", label: "Branch", required: true, type: "select", options: (f) => keep(branches, f.branch), placeholder: "Select branch",
          onChange: () => ({ workLocation: "" }) // the old site may belong to another branch
        },
        {
          key: "workLocation", label: "Site / Work Location", required: true, type: "select", placeholder: "Select site location", hint: "Select a branch first",
          options: (f) => keep(siteRows.filter((r: any) => inBranch(r, f.branch)).map((r: any) => r.siteLocationName), f.workLocation)
        },
        { key: "isFixed", label: "Is Fixed", required: true, type: "select", options: ["True", "False"], placeholder: "Select True or False" },
        { key: "workingDays", visible: (f) => f.isFixed === "True", label: "No. of Working Days", required: true, type: "number", placeholder: "Enter number of working days" },
        { key: "salary", visible: (f) => f.isFixed === "True", label: "Salary (₹)", required: true, type: "number", placeholder: "Enter salary amount" },

      ]
    },
    {
      icon: History, title: "6. Previous Work Experience", fields: [
        { key: "previousCompany", label: "Previous Organisation Name", required: true, placeholder: "Enter previous organisation name" },
        { key: "designation", label: "Designation", required: true, placeholder: "Enter designation" },
        { key: "periodOfService", label: "Period of Service", required: true, placeholder: "e.g. 2 years, 2.5 yrs, 2/6 years" },
        { key: "reasonForLeaving", label: "Reason for Leaving", required: true, placeholder: "Enter reason for leaving" },
        { key: "totalExperience", label: "Total Work Experience", required: true, placeholder: "e.g. 5 years, 5.5 yrs, 5/6 years" },
      ]
    },
    {
      icon: PhoneCall, title: "7. Emergency Contact Details", fields: [
        { key: "emergencyName", label: "Full Name", required: true, placeholder: "Enter contact person's name" },
        { key: "emergencyRelationship", label: "Relationship", required: true, placeholder: "e.g. Father, Wife" },
        { key: "emergencyContactNumber", label: "Contact Number", required: true, type: "tel", placeholder: "Enter 10 digit contact number" },
        { key: "emergencyAadhaarNumber", label: "Aadhaar Number (ID Proof)", required: true, placeholder: "Enter 12 digit Aadhaar number", maxLength: 12, onChange: onlyDigits("emergencyAadhaarNumber", 12) },
        { key: "emergencyAadhaarFile", label: "Aadhaar ID Proof", required: true, type: "file" },
        { key: "emergencyAddress", label: "Address", required: true, type: "textarea", rows: 3, span: 6, placeholder: "Enter address" },
      ]
    },
    {
      icon: ClipboardCheck, title: "8. Onboarding", fields: [
        { key: "inductionDate", label: "Date of Induction", required: true, type: "date", maxDate: () => localToday(), hint: "Name & designation of authorised person" },
        { key: "authorisedPerson", label: "Authorised Person Name", required: true, placeholder: "Enter name" },
        { key: "authorisedPersonDesignation", label: "Designation", required: true, placeholder: "Enter designation" },
        { key: "approvedDate", label: "Approved Date", required: true, type: "date", maxDate: () => localToday() },
        { key: "approvedBy", label: "Approved By", required: true, placeholder: "Enter name" },
      ]
    },
    {
      icon: Package, title: "9. Office Kit", fields: [
        { key: "uniformHandoverDate", label: "Uniform (2 pairs) – Date of Handover", required: true, type: "date", maxDate: () => localToday() },
        { key: "idCardHandoverDate", label: "ID Card – Date of Handover", required: true, type: "date", maxDate: () => localToday() },
        { key: "medicalCertificateFile", label: "Medical Certificate", required: false, type: "file", hint: "Validity: 6/12 months" },
        { key: "policeVerificationFile", label: "Police Verification Certificate", required: false, type: "file", hint: "Validity: 1 year" },
        { key: "status", label: "Status", required: true, type: "select", options: ["Active", "Inactive"] },

      ]
    },
  ], [editId, editType, sameAddress, licenceRequired, passwordRequired, role, bloodGroups.join(), maritalStatuses.join(), licenseTypes.join(), designations, branches.join(), siteRows.map((r: any) => `${r.branchId}:${r.branchName}:${r.siteLocationName}`).join()]); // eslint-disable-line

  const initial = useMemo(() => {
    const base = {
      ...initialOf(null), employeeId: "", userType: "Driver", currentDesignation: "", dutyType: "", password: "", profilePhotoFile: [],
      uanNumber: "", pfNumber: "", esiNumber: "", bankName: "", bankBranch: "", bankAddress: "", authorisedPersonDesignation: "",
      branch: "", isFixed: "True", isPfApplicable: "False",
    };
    return current ? { ...base, ...current } : base;
  }, [!!current]); // eslint-disable-line

  /* a saved profile shows the check box as the server has it */
  useEffect(() => { setSameChoice(raw ? !!raw.presentAddressSameAsPermanent : null); }, [raw]);

  /* section 1 open, sections 2 to 9 collapsed (re-run once the edit record has loaded and the form is on screen) */
  const formShown = !(editId !== null && !current);
  useCollapsibleSections(pageRef, sections.map((s) => s.title), editId === null ? "Save Profile" : "Update Profile", formShown);

  /* contact number / Aadhaar must be unique across every profile */
  const validate = (f) => {
    const errs: any = validateDriver(f); // duplicate mobile / Aadhaar is checked by the server
    if (f.userType !== "Driver") DRIVER_ONLY.forEach((k) => { errs[k] = ""; });

    errs.employeeId = vEmployeeId(f.employeeId, employees.filter((e) => String(e.authId) !== editId).map((e) => e.employeeId));

    /* Duty Type: required for every role (the API needs it). Password: required on Add; read-only on Edit */
    errs.dutyType = !f.dutyType ? "Duty Type is required" : DUTY_TYPES.includes(f.dutyType) ? "" : "Select In Office, Out Office or Both";
    const pw = String(f.password ?? "");
    errs.password = pw
      ? (/\s/.test(pw) ? "Password cannot contain spaces" : pw.length < 6 ? "Password must be at least 6 characters" : pw.length > 50 ? "Password cannot exceed 50 characters" : "")
      : (editId !== null ? "" : "Password is required");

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

    if (f.isFixed !== "True") errs.workingDays = "";
    errs.pfNumber = f.isPfApplicable === "True" && !String(f.pfNumber ?? "").trim() ? "PF Number is required" : "";

    /* same rules as the server, so the message shows under the field before saving */
    const pan = String(f.panNumber ?? "").trim().toUpperCase();
    errs.panNumber = !pan || /^[A-Z]{5}\d{4}[A-Z]$/.test(pan) ? "" : "Enter a valid PAN (e.g. ABCPE1234F)";
    const licence = String(f.drivingLicenceNumber ?? "").trim();
    errs.drivingLicenceNumber = !licence || /^[A-Z]{2}\d{13}$/.test(licence) ? "" : "Enter state code + 13 digits (e.g. TS0920110012345)";

    /* a choice with no server id would not be saved (and would be blank on Edit) */
    [["bloodGroup", "bloodGroups", "bloodGroup"], ["maritalStatus", "maritalStatuses", "maritalStatus"],
    ["drivingLicenceType", "licenseTypes", "name"], ["workLocation", "siteLocation", "siteLocationName"]].forEach(([field, master, key]) => {
      if (f[field] && idOf(master, key, f[field]) === "") errs[field] = "This option is not in Master Data, so it cannot be saved. Add it there first.";
    });
    /* names, addresses, bank / PF / ESI numbers, dates and uploads */
    Object.entries(employeeRules(f)).forEach(([k, m]) => {
      if (sameAddress && (k === "presentAddress" || k === "addressProofFile")) return;
      if (f.isFixed !== "True" && (k === "workingDays" || k === "salary")) return;
      if (f.isPfApplicable !== "True" && k === "pfNumber") return;
      if (!errs[k]) errs[k] = m;
    });
    return errs;
  };

  const onSubmit = async (d) => {
    const body = toBody({ ...d, sameAddress });
    const ids = {
      designationId: designations.find((x) => x.name === d.currentDesignation)?.id,
      bloodGroupId: idOf("bloodGroups", "bloodGroup", d.bloodGroup),
      maritalStatusId: idOf("maritalStatuses", "maritalStatus", d.maritalStatus),
      licenceTypeId: idOf("licenseTypes", "name", d.drivingLicenceType),
      branchId: branchIdOf(d.branch),
      siteLocationId: masters.siteLocation.items.find((r: any) => inBranch(r, d.branch) && r.siteLocationName === d.workLocation)?.id,
    };
    try {
      const res = await dispatch(editId === null ? createEmployee({ form: body, ids }) : updateEmployee({ id: editId, form: body, ids })).unwrap();
      nav(LIST, { state: { toast: res?.message || `Employee ${editId === null ? "created" : "updated"} successfully` } });
    } catch (e) {
      toast.error(String(e)); // stay on the form so nothing is lost
    }
  };

  /* editing: wait until the record is here, so the form opens filled in */
  if (editId !== null && !current) {
    return <div className="zpage"><div className="zcard vf-empty">{loadError || "Loading profile…"} <button className="zbtn" onClick={() => nav(LIST)}>Back to Profiles</button></div></div>;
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