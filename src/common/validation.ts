/* ONE place for every form rule. Each rule returns "" (ok) or an error message.
   Usage in a page:
     const bad = firstError(vRequired(name, "State name"), vEmail(email));
     if (bad) return toast.error(bad);                                           */
const s = (v) => String(v ?? "").trim();

export const firstError = (...msgs) => msgs.find(Boolean) || "";

export const vRequired = (v, label = "This field") => (s(v) ? "" : `${label} is required`);
export const vEmail = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(v)) ? "" : "Enter a valid email address");
export const vMin = (v, n, label = "Password") => (String(v ?? "").length >= n ? "" : `${label} must be at least ${n} characters`);
/* login / forgot-password mobile: 10 digits starting with 6-9 */
export const vLoginMobile = (v) => (/^[6-9]\d{9}$/.test(s(v).replace(/[\s-]/g, "")) ? "" : "Enter a valid 10-digit mobile number");
export const vOtp = (v, len = 4) => (new RegExp(`^\\d{${len}}$`).test(s(v)) ? "" : `Enter the ${len}-digit OTP`);
export const vMatch = (a, b, msg = "Passwords do not match") => (a === b ? "" : msg);
export const vDifferent = (a, b, msg = "New password must be different from the current password") => (a !== b ? "" : msg);
export const vMobile = (v) => (/^(\+?91)?[6-9]\d{9}$/.test(s(v).replace(/[\s-]/g, "")) ? "" : "Enter a valid 10-digit mobile number");

/* ---------- name-type fields (state, city ...) ---------- */
export const vName = (v, label = "Name", { min = 2, max = 50 } = {}) => {
  const value = s(v);
  if (!value) return `${label} is required`;
  if (value.length < min) return `${label} must contain at least ${min} characters`;
  if (value.length > max) return `${label} cannot exceed ${max} characters`;
  if (!/^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/.test(value))
    return `Please enter a valid ${label.toLowerCase()}. Numbers and special characters are not allowed`;
  return "";
};
export const vStateName = (v) => vName(v, "State name");

/* duplicate check: pass the existing names (without the record being edited) */
export const vUnique = (v, existing = [], label = "State") =>
  existing.some((x) => String(x).trim().toLowerCase() === s(v).toLowerCase()) ? `${label} already exists` : "";

/* ---------- Branch form ----------
   Same order everywhere: required -> length -> allowed characters. Messages are short, sentence-case and say how to fix the value. */
const len = (v, label, min, max) => {
  const x = s(v);
  if (x.length < min) return `${label} must be at least ${min} characters`;
  if (x.length > max) return `${label} must not exceed ${max} characters`;
  return "";
};
export const vBranchName = (v) => {
  if (!s(v)) return "Branch name is required";
  return len(v, "Branch name", 2, 100) || (/^[A-Za-z0-9][A-Za-z0-9 &-]*$/.test(s(v)) ? "" : "Branch name may contain only letters, numbers, spaces, & and -");
};
export const vBranchCode = (v) => {
  if (!s(v)) return "";
  return len(v, "Branch code", 2, 20) || (/^[A-Za-z0-9-]+$/.test(s(v)) ? "" : "Branch code may contain only letters, numbers and hyphens");
};
export const vCity = (v) => {
  if (!s(v)) return "";
  return len(v, "City", 2, 50) || (/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/.test(s(v)) ? "" : "City may contain only letters, spaces and hyphens");
};
export const vOptEmail = (v) => (!s(v) ? "" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(v)) ? "" : "Enter a valid email address (e.g. name@company.com)");
export const vContactName = (v) => {
  if (!s(v)) return "Contact name is required";
  return len(v, "Contact name", 2, 60) || (/^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/.test(s(v)) ? "" : "Contact name may contain only letters, spaces, apostrophes and hyphens");
};
export const vMobile10 = (v) => {
  if (!s(v)) return "Contact mobile is required";
  return /^[6-9]\d{9}$/.test(s(v).replace(/[\s-]/g, "")) ? "" : "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9";
};
export const vMaxLen = (v, max, label = "This field") => (s(v).length > max ? `${label} must not exceed ${max} characters` : "");
export const vOneOf = (v, list, label = "Status") => (list.includes(v) ? "" : `${label} must be ${list.join(" or ")}`);

/* ---------- generic building blocks (masters, companies, drivers) ---------- */
const lenMsg = (v, label, min, max) => {
  const x = s(v);
  if (x.length < min) return `${label} must contain at least ${min} characters`;
  if (x.length > max) return `${label} cannot exceed ${max} characters`;
  return "";
};

/* required text with length + allowed-characters rule */
export const vText = (v, label, { min = 2, max = 50, re, reMsg, required = true }: any = {}) => {
  if (!s(v)) return required ? `${label} is required` : "";
  return lenMsg(v, label, min, max) || (re && !re.test(s(v)) ? reMsg || `${label} contains invalid characters` : "");
};
export const vSelectReq = (v, label) => (s(v) ? "" : `Select ${label.toLowerCase()}`);

/* ---------- Expense Sub Category: letters only, no numbers ----------
   Allows spaces and & / . ' - between words (e.g. "Fuel & Oil", "Tyres / Tubes"). */
export const vSubCategory = (v, label = "Expense sub category", { required = true } = {}) =>
  vText(v, label, {
    min: 2,
    max: 50,
    required,
    re: /^[A-Za-z]+(?:[ &/.'-]+[A-Za-z]+)*$/,
    reMsg: `${label} can contain only letters, spaces, & / . ' and -. Numbers are not allowed`,
  });
export const vDigits = (v, n, label, required = false) => {
  const d = s(v).replace(/[\s-]/g, "");
  if (!d) return required ? `${label} is required` : "";
  return new RegExp(`^\\d{${n}}$`).test(d) ? "" : `${label} must be exactly ${n} digits`;
};
export const vPerson = (v, label = "Name", required = true) =>
  vText(v, label, { min: 2, max: 60, required, re: /^[A-Za-z]+(?:[ '.-][A-Za-z]+)*$/, reMsg: `${label} can contain only letters, spaces, apostrophes, dots and hyphens` });
/* shown while typing: numbers and other symbols are not allowed in a person's name */
export const nameTypingError = (v, label = "Full name") =>
  (/[^A-Za-z '.-]/.test(String(v ?? "")) ? `${label} can contain only letters. Numbers are not allowed` : "");
export const vMobileReq = (v, label = "Mobile number", required = true) => {
  if (!s(v)) return required ? `${label} is required` : "";
  return /^[6-9]\d{9}$/.test(s(v).replace(/[\s-]/g, "")) ? "" : `Enter a valid 10-digit ${label.toLowerCase()} (starts with 6-9)`;
};
export const vGst = (v) => (!s(v) || /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s(v)) ? "" : "Enter a valid 15-character GST number (e.g. 36AABCT1234F1Z5)");
export const vPan = (v) => (!s(v) || /^[A-Z]{5}\d{4}[A-Z]$/.test(s(v)) ? "" : "Enter a valid PAN (e.g. AABCT1234F)");
/* ---------- Pincode ----------
   - exactly 6 digits
   - cannot start with 0          (so 000000 is invalid)
   - no letters / spaces / special characters
   500001 and 123456 are valid formats (whether the postal code really exists is NOT verified).
   Optional by default; pass { required: true } to make it mandatory. */
export const vPincode = (v, { required = false } = {}) => {
  const x = s(v);
  if (!x) return required ? "Pincode is required" : "";
  if (/[^0-9]/.test(x)) return "Pincode can contain only digits (no letters, spaces or special characters)";
  if (x.startsWith("0")) return "Pincode cannot start with 0";
  if (x.length !== 6) return "Pincode must be exactly 6 digits";
  return "";
};
export const vDL = (v) => {
  if (!s(v)) return "Driving licence number is required";
  return /^[A-Z]{2}\d{13}$/.test(s(v).replace(/[\s-]/g, "").toUpperCase()) ? "" : "Enter a valid licence number (2 letters + 13 digits, e.g. TS0920150012345)";
};
export const vAadhaar = (v) => (!s(v) || /^[2-9]\d{11}$/.test(s(v).replace(/\s/g, "")) ? "" : "Enter a valid 12 digit Aadhaar number (it cannot start with 0 or 1)");
export const vNumber = (v, label, { min = 0, max = 9999999, required = false } = {}) => {
  if (s(v) === "") return required ? `${label} is required` : "";
  const n = Number(v);
  if (Number.isNaN(n)) return `${label} must be a number`;
  if (n < min) return `${label} must be ${min} or more`;
  if (n > max) return `${label} cannot exceed ${max}`;
  return "";
};

/* picked files: [{ name, size, file? }] – only new uploads (file) are size/type checked */
export const vFile = (list, label, { required = false, max = 5, exts = ["pdf", "jpg", "jpeg", "png", "svg", "webp"] } = {}) => {
  const f = Array.isArray(list) ? list : [];
  if (!f.length) return required ? `${label} is required` : "";
  const bad = f.find((x) => x.file && !exts.includes(String(x.name).split(".").pop().toLowerCase()));
  if (bad) return `${label} must be ${exts.join(", ").toUpperCase()}`;
  if (f.some((x) => x.file && x.size > max * 1048576)) return `${label} must be smaller than ${max} MB`;
  return "";
};
export const vDateNotPast = (v, label) => {
  if (!s(v)) return `${label} is required`;
  const d = new Date(`${v}T00:00:00`);
  if (Number.isNaN(d.getTime())) return `Enter a valid ${label.toLowerCase()}`;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return d < t ? `${label} cannot be in the past` : "";
};

/* ---------- Driver bio-data (Dinesh Travels employee form) ---------- */
export const vIfsc = (v) => (!s(v) || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(s(v).toUpperCase()) ? "" : "Enter a valid IFSC code (e.g. SBIN0001234)");
export const vMicr = (v) => (!s(v) || /^\d{9}$/.test(s(v).replace(/\s/g, "")) ? "" : "MICR code must be exactly 9 digits");
export const vAccountNo = (v) => (!s(v) || /^\d{9,18}$/.test(s(v).replace(/\s/g, "")) ? "" : "Account number must be 9 to 18 digits");
export const vDob = (v, minAge = 18) => {
  if (!s(v)) return "";
  const d = new Date(`${v}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "Enter a valid date of birth";
  const t = new Date(); t.setHours(0, 0, 0, 0);
  if (d > t) return "Date of birth cannot be in the future";
  const cut = new Date(t.getFullYear() - minAge, t.getMonth(), t.getDate());
  return d > cut ? `Driver must be at least ${minAge} years old` : "";
};
export const vNotFuture = (v, label) => {
  if (!s(v)) return "";
  const d = new Date(`${v}T00:00:00`);
  if (Number.isNaN(d.getTime())) return `Enter a valid ${label.toLowerCase()}`;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return d > t ? `${label} cannot be in the future` : "";
};

/* ---------- Marital Status master ---------- */
export const vMaritalStatus = (v) =>
  vText(v, "Marital status", { min: 2, max: 30, re: /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/, reMsg: "Marital status can contain only letters, spaces and hyphens" });

/* ---------- Site Location (GPS) ---------- */
export const vLatitude = (v) => {
  const x = s(v);
  if (!x) return "Latitude is required";
  if (!/^-?\d{1,2}(\.\d{1,7})?$/.test(x)) return "Enter a valid latitude (e.g. 17.4399, up to 7 decimals)";
  return Number(x) < -90 || Number(x) > 90 ? "Latitude must be between -90 and 90" : "";
};
export const vLongitude = (v) => {
  const x = s(v);
  if (!x) return "Longitude is required";
  if (!/^-?\d{1,3}(\.\d{1,7})?$/.test(x)) return "Enter a valid longitude (e.g. 78.4983, up to 7 decimals)";
  return Number(x) < -180 || Number(x) > 180 ? "Longitude must be between -180 and 180" : "";
};
export const vRadius = (v, { min = 10, max = 5000 } = {}) => {
  const x = s(v);
  if (!x) return "Radius is required";
  if (!/^\d+$/.test(x)) return "Radius must be a whole number of meters";
  return Number(x) < min || Number(x) > max ? `Radius must be between ${min} and ${max} meters` : "";
};

/* =====================================================================
   Extra rules used by the sales / bookings / expenses / fleet / users forms.
   Every rule returns "" (ok) or a short message. Optional fields pass when empty.
   ===================================================================== */

/* money: a number, >= min, <= max, at most 2 decimals. min 0.01 => "must be greater than 0" */
export const vAmount = (v, label, { required = false, min = 0, max = 9999999, positive = false } = {}) => {
  const x = s(v);
  if (!x) return required ? `${label} is required` : "";
  if (!/^\d+(\.\d{1,2})?$/.test(x)) return `${label} must be a valid amount (numbers only, up to 2 decimals)`;
  const n = Number(x);
  if (positive && n <= 0) return `${label} must be greater than 0`;
  if (n < min) return `${label} must be ${min} or more`;
  if (n > max) return `${label} cannot exceed ${max.toLocaleString("en-IN")}`;
  return "";
};

/* whole number in a range (seats, days, display order ...) */
export const vInt = (v, label, { required = false, min = 0, max = 9999 } = {}) => {
  const x = s(v);
  if (!x) return required ? `${label} is required` : "";
  if (!/^\d+$/.test(x)) return `${label} must be a whole number`;
  const n = Number(x);
  return n < min || n > max ? `${label} must be between ${min} and ${max}` : "";
};

/* Indian vehicle registration: TS09UA1234, TS 09 UA 1234, TS-09-UA-1234 or BH series 22BH1234AA */
export const vVehicleNo = (v, { required = true } = {}) => {
  const x = s(v).replace(/[\s-]/g, "").toUpperCase();
  if (!x) return required ? "Vehicle number is required" : "";
  return /^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}$/.test(x) || /^\d{2}BH\d{4}[A-Z]{1,2}$/.test(x)
    ? "" : "Enter a valid vehicle number (e.g. TS 09 UA 1234)";
};

/* customer / company / seller names: letters, digits and . , & ' - ( ) / */
export const vParty = (v, label = "Customer name", { required = true, min = 2, max = 80 } = {}) => {
  const x = s(v);
  if (!x) return required ? `${label} is required` : "";
  if (x.length < min) return `${label} must be at least ${min} characters`;
  if (x.length > max) return `${label} cannot exceed ${max} characters`;
  return /^[A-Za-z0-9][A-Za-z0-9 .,&'()/-]*$/.test(x) ? "" : `${label} contains invalid characters`;
};

/* place names (from / to / location) */
export const vPlace = (v, label = "Location", { required = true, min = 2, max = 80 } = {}) => {
  const x = s(v);
  if (!x) return required ? `${label} is required` : "";
  if (x.length < min) return `${label} must be at least ${min} characters`;
  if (x.length > max) return `${label} cannot exceed ${max} characters`;
  return /^[A-Za-z0-9][A-Za-z0-9 .,&'()/-]*$/.test(x) ? "" : `${label} contains invalid characters`;
};

/* reference / document numbers: letters, digits, - / _ (e.g. QT-1005, INV-2005, TS-CH-000123, UPI txn no) */
export const vRef = (v, label = "Reference number", { required = false, min = 3, max = 30 } = {}) => {
  const x = s(v);
  if (!x) return required ? `${label} is required` : "";
  if (x.length < min) return `${label} must be at least ${min} characters`;
  if (x.length > max) return `${label} cannot exceed ${max} characters`;
  return /^[A-Za-z0-9][A-Za-z0-9/_-]*$/.test(x) ? "" : `${label} may contain only letters, numbers, - / and _`;
};

/* a later date must not be before an earlier one (ISO yyyy-mm-dd strings) */
export const vDateOrder = (from, to, label = "End date", fromLabel = "start date") =>
  s(from) && s(to) && s(to) < s(from) ? `${label} cannot be before the ${fromLabel}` : "";

/* GSTIN typed in lower case is still accepted */
export const vGstin = (v) => vGst(s(v).toUpperCase());

/* comma / semicolon separated list of e-mails, max 10 */
export const vEmailList = (v, label = "Recipient emails", { required = true, max = 10 } = {}) => {
  const list = s(v).split(/[,;]/).map((x) => x.trim()).filter(Boolean);
  if (!list.length) return required ? `${label} are required` : "";
  if (list.length > max) return `${label}: add at most ${max} addresses`;
  const bad = list.find((x) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x));
  return bad ? `"${bad}" is not a valid email address` : "";
};

/* password set by an admin: 6-32 characters, no spaces */
export const vPassword = (v, { required = true, min = 6, max = 32 } = {}) => {
  const x = String(v ?? "");
  if (!x) return required ? "Password is required" : "";
  if (/\s/.test(x)) return "Password cannot contain spaces";
  if (x.length < min) return `Password must be at least ${min} characters`;
  return x.length > max ? `Password cannot exceed ${max} characters` : "";
};

/* time typed as text: 09:00 AM, 9:30 pm or 18:45 */
export const vTimeText = (v, label = "Time", { required = false } = {}) => {
  const x = s(v);
  if (!x) return required ? `${label} is required` : "";
  return /^(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM)$/i.test(x) || /^([01]?\d|2[0-3]):[0-5]\d$/.test(x)
    ? "" : `Enter a valid ${label.toLowerCase()} (e.g. 09:00 AM)`;
};
/* minutes since midnight for a vTimeText-valid value */
export const timeToMin = (v) => {
  const m = s(v).match(/^(\d{1,2}):(\d{2})\s?(AM|PM)?$/i);
  if (!m) return NaN;
  let h = Number(m[1]);
  const ap = (m[3] || "").toUpperCase();
  if (ap === "PM" && h < 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return h * 60 + Number(m[2]);
};

/* first rule that fails, for one field: vAll(vRef(...), vMaxLen(...)) */
export const vAll = firstError;
/* mobile inputs: digits only, never more than 10. A pasted +91 number keeps its last 10 digits. */
export const toMobile = (v) => {
  const d = String(v ?? "").replace(/\D/g, "");
  return (d.length === 12 && d.startsWith("91") ? d.slice(2) : d).slice(0, 10);
};

/* =====================================================================
   Employee form (Add / Edit Profile)
   ===================================================================== */
/* Extra checks for Add / Edit Profile (required-field messages come from the form itself).
   Returns { fieldKey: message } for the fields that are wrong. Empty values are skipped. */
const t = (v: any) => String(v ?? "").trim();
const match = (v: any, re: RegExp, msg: string) => (!t(v) || re.test(t(v)) ? "" : msg);
const words = (v: any, label: string, max = 60) =>
  vText(v, label, { min: 2, max, required: false, re: /^[A-Za-z]+(?:[ .&/'()-]*[A-Za-z)]+)*\.?$/, reMsg: `${label} can contain only letters and spaces` });
const address = (v: any, label: string) =>
  vText(v, label, { min: 10, max: 250, required: false, re: /[A-Za-z]/, reMsg: `Enter a proper ${label.toLowerCase()}` });

/* Employee ID: letters and numbers, optionally joined by hyphens (e.g. DNT-002, EMP-D2, 1045).
   `others` = Employee IDs already used by other profiles. */
export const vEmployeeId = (v: any, others: any[] = []) => {
  const x = t(v).toUpperCase();
  if (!x) return "Employee ID is required";
  if (x.length < 2 || x.length > 15) return "Employee ID must be 2 to 15 characters";
  if (!/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(x)) return "Use only letters, numbers and hyphens (e.g. DNT-002, EMP-D2)";
  return others.some((o) => t(o).toUpperCase() === x) ? "Employee ID already exists" : "";
};

export function employeeRules(f: any) {
  const out: Record<string, string> = {};
  const set = (k: string, msg: string) => { if (msg && !out[k]) out[k] = msg; };
  const driver = f.userType === "Driver";

  /* personal */
  set("name", vPerson(f.name, "Full name", false));
  set("dateOfBirth", vDob(f.dateOfBirth).replace("Driver", "Employee"));
  if (t(f.dateOfBirth) && Number(t(f.dateOfBirth).slice(0, 4)) < new Date().getFullYear() - 100) set("dateOfBirth", "Enter a valid date of birth");

  /* contact */
  set("permanentAddress", address(f.permanentAddress, "Permanent address"));
  set("presentAddress", address(f.presentAddress, "Present address"));
  if (t(f.emergencyContactNumber) && t(f.emergencyContactNumber) === t(f.mobileNumber)) set("emergencyContactNumber", "Must be different from the employee's contact number");

  /* identification */
  if (driver) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (t(f.drivingLicenceExpiry) && new Date(`${f.drivingLicenceExpiry}T00:00:00`) < today) set("drivingLicenceExpiry", "Driving licence has expired");
    set("badgeNumber", match(f.badgeNumber, /^[A-Za-z0-9/-]{2,30}$/, "Badge number can contain only letters, numbers, - and /"));
  }

  /* account */
  set("bankName", words(f.bankName, "Bank name"));
  set("bankBranch", words(f.bankBranch, "Branch name"));
  set("bankAddress", address(f.bankAddress, "Bank address"));
  set("uanNumber", match(f.uanNumber, /^\d{12}$/, "UAN number must be exactly 12 digits"));
  set("pfNumber", match(f.pfNumber, /^[A-Z0-9/ -]{5,30}$/i, "Enter a valid PF number (e.g. TS/HYD/0012345/000/0001234)"));
  set("esiNumber", match(f.esiNumber, /^(\d{10}|\d{17})$/, "ESI number must be 10 or 17 digits"));

  /* job and experience */
  set("salary", vAmount(f.salary, "Salary", { positive: true }));
  set("previousCompany", match(f.previousCompany, /^[A-Za-z0-9][A-Za-z0-9 .,&'()-]{1,99}$/, "Enter a valid organisation name"));
  set("designation", words(f.designation, "Designation"));
  set("reasonForLeaving", match(f.reasonForLeaving, /[A-Za-z]{2}/, "Enter the reason in words"));

  /* emergency and onboarding */
  set("emergencyName", vPerson(f.emergencyName, "Contact person's name", false));
  set("emergencyRelationship", words(f.emergencyRelationship, "Relationship", 40));
  if (t(f.emergencyAadhaarNumber) && t(f.emergencyAadhaarNumber) === t(f.aadhaarNumber)) set("emergencyAadhaarNumber", "Must be different from the employee's Aadhaar number");
  set("emergencyAddress", address(f.emergencyAddress, "Address"));
  set("authorisedPerson", vPerson(f.authorisedPerson, "Authorised person name", false));
  set("authorisedPersonDesignation", words(f.authorisedPersonDesignation, "Designation"));
  set("approvedBy", vPerson(f.approvedBy, "Approved by", false));

  /* uploads: type and size of newly picked files */
  set("profilePhotoFile", vFile(f.profilePhotoFile, "Profile photo", { exts: ["jpg", "jpeg", "png"] }));
  [["addressProofFile", "Address proof"], ["aadhaarFile", "Aadhaar document"], ["panFile", "PAN document"],
  ["drivingLicenceFile", "Driving licence document"], ["bankProofFile", "Cheque / passbook"], ["emergencyAadhaarFile", "Aadhaar ID proof"],
  ["medicalCertificateFile", "Medical certificate"], ["policeVerificationFile", "Police verification certificate"],
  ].forEach(([k, label]) => set(k, vFile(f[k], label, { exts: ["pdf", "jpg", "jpeg", "png"] })));

  return out;
}

/* Experience typed in a short or long form -> the wording the server accepts ("2 years 5 months").
   "2" / "2 yrs" / "2 years"      -> 2 years 0 months
   "2.5" / "2.5 years"            -> two and a half years (2 years 6 months)
   "2/6" / "2/6 years"            -> 2 years 6 months
   "2 years 3 months" / "2y 3m"   -> 2 years 3 months
   Returns "" when the text cannot be understood. */
const YR = "(?:years?|yrs?|y)";
const MO = "(?:months?|mos?|m)";
export const toDuration = (v: any) => {
  const x = s(v).toLowerCase().replace(/\s+/g, " ").trim();
  let y: number, m: number;
  let p: RegExpMatchArray | null;
  if ((p = x.match(new RegExp(`^(\\d{1,2}) ?\\/ ?(\\d{1,2})(?: ?${YR})?$`))) ||
    (p = x.match(new RegExp(`^(\\d{1,2}) ?${YR}(?: ?(\\d{1,2}) ?${MO})?$`)))) {
    y = Number(p[1]); m = Number(p[2] || 0);
  } else if ((p = x.match(new RegExp(`^(\\d{1,2}(?:\\.\\d{1,2})?)(?: ?${YR})?$`)))) {
    const total = Math.round(Number(p[1]) * 12);
    y = Math.floor(total / 12); m = total % 12;
  } else if ((p = x.match(new RegExp(`^(\\d{1,2}) ?${MO}$`)))) {
    y = Math.floor(Number(p[1]) / 12); m = Number(p[1]) % 12;
  } else return "";
  return m > 11 ? "" : `${y} years ${m} months`;
};

/* =====================================================================
   Vehicle form – Basic Vehicle Information
   ===================================================================== */

/* seating capacity: passengers + driver, e.g. 7+1 (a plain number like 8 or 8964 is not accepted) */
/* seating capacity: a plain number (7) or passengers + driver (7+1) */
export const vSeating = (v) => {
  const x = s(v);
  if (!x) return "Seating capacity is required";

  /* plain number: 1 to 99 */
  if (/^\d{1,2}$/.test(x)) return Number(x) >= 1 ? "" : "Seating capacity must be at least 1";

  /* passengers + driver */
  const m = x.match(/^(\d{1,2})\s*\+\s*(\d{1,2})$/);
  if (!m) return "Enter seating capacity like 7 or 7+1";
  if (Number(m[1]) < 1) return "Passengers must be at least 1";
  if (Number(m[2]) < 1) return "Driver count must be at least 1";
  return "";
};

/* month & year of manufacture: yyyy-mm, not in the future, not before 1980 */
export const vMfgMonth = (v) => {
  const x = s(v);
  if (!x) return "Month & year of manufacture is required";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(x)) return "Enter a valid month and year (mm/yyyy)";
  const [y, m] = x.split("-").map(Number);
  const now = new Date();
  if (y < 1980) return "Manufacture year cannot be before 1980";
  if (y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth() + 1)) return "Manufacture month cannot be in the future";
  return "";
};

/* date of registration: yyyy-mm-dd, not in the future, not before the manufacture month */
export const vRegDate = (v, mfgMonth = "") => {
  const x = s(v);
  if (!x) return "Date of registration is required";
  const d = new Date(`${x}T00:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x) || Number.isNaN(d.getTime())) return "Enter a valid date of registration";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (d > today) return "Date of registration cannot be in the future";
  if (s(mfgMonth) && x.slice(0, 7) < s(mfgMonth)) return "Registration date is before the manufacture date";
  return "";
};

/* chassis number: 17 letters / digits, no I, O or Q (standard VIN) */
export const vChassis = (v) => {
  const x = s(v).replace(/\s/g, "").toUpperCase();
  if (!x) return "Chassis number is required";
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(x) ? "" : "Chassis number must be 17 letters / digits (no I, O or Q)";
};

/* engine number: 5-25 letters / digits (hyphen allowed) */
export const vEngine = (v) => {
  const x = s(v).replace(/\s/g, "").toUpperCase();
  if (!x) return "Engine number is required";
  return /^[A-Z0-9-]{5,25}$/.test(x) ? "" : "Engine number must be 5-25 letters / digits";
};

/* duplicate check that ignores spaces, hyphens and case. `others` = every other vehicle (leave out the one being edited) */
export const vVehicleUnique = (value, others = [], pick = (r) => r, label = "This value") => {
  const norm = (z) => s(z).replace(/[\s-]/g, "").toLowerCase();
  const x = norm(value);
  return x && others.some((r) => norm(pick(r)) === x) ? `${label} already exists` : "";
};

/* whole Basic Vehicle Information tab.
   form:   { regNo, make, model, type, seatsId, mfgMonth, regDate, chassisNo, engineNo, status }
   others: every other vehicle (leave out the one being edited)
   returns { field: message } – "" means the field is valid */
export const validateVehicle = (form, others = []) => ({
  regNo: vVehicleNo(form.regNo) || vVehicleUnique(form.regNo, others, (r) => r.regNo, "This vehicle number"),
  make: vSelectReq(form.make, "Vehicle make"),
  model: vSelectReq(form.model, "Vehicle model"),
  type: vSelectReq(form.type, "Vehicle type"),
  seatsId: vSelectReq(form.seatsId, "Seating capacity"),
  mfgMonth: vMfgMonth(form.mfgMonth),
  regDate: vRegDate(form.regDate, form.mfgMonth),
  chassisNo: vChassis(form.chassisNo) || vVehicleUnique(form.chassisNo, others, (r) => r.chassisNo, "This chassis number"),
  engineNo: vEngine(form.engineNo) || vVehicleUnique(form.engineNo, others, (r) => r.engineNo, "This engine number"),
  status: vOneOf(form.status, ["Active", "Inactive"], "Vehicle status"),
});

/* =====================================================================
   Vehicle form – every other tab
   ===================================================================== */

/* attachments on the vehicle form */
export const VEHICLE_DOC_EXTS = ["pdf", "jpg", "jpeg", "png"];
export const vVehicleDoc = (file: { name: string; size: number }, maxMb = 5) => {
  const ext = String(file.name).split(".").pop()!.toLowerCase();
  if (!VEHICLE_DOC_EXTS.includes(ext)) return "Only PDF, JPG or PNG files are allowed";
  if (!file.size) return "This file is empty";
  return file.size > maxMb * 1048576 ? `File must be smaller than ${maxMb} MB` : "";
};

/* yyyy-mm-dd between 1980 and 2100; past = true also rejects future dates */
const vVehicleDate = (v: any, label: string, past = false) => {
  const x = s(v);
  if (!x) return "";
  const d = new Date(`${x}T00:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x) || Number.isNaN(d.getTime()) || d.getFullYear() < 1980 || d.getFullYear() > 2100) return `Enter a valid ${label.toLowerCase()}`;
  return past ? vNotFuture(x, label) : "";
};

/* Format rules only: empty values are skipped (the form marks its own mandatory fields).
   Expired documents are allowed, so they can be recorded and alerted. Returns { field: message }. */
export function vehicleDetailRules(f: any) {
  const out: Record<string, string> = {};
  const set = (k: string, msg: string) => { if (msg && !out[k]) out[k] = msg; };
  const has = (k: string) => s(f[k]) !== "";
  const test = (k: string, re: RegExp, msg: string) => set(k, !has(k) || re.test(s(f[k])) ? "" : msg);
  const money = (k: string, label: string, positive = false) => set(k, vAmount(f[k], label, { positive, max: 999999999 }));
  const whole = (k: string, label: string, min: number, max: number) => set(k, vInt(f[k], label, { min, max }));
  const date = (k: string, label: string, past = false) => set(k, vVehicleDate(f[k], label, past));
  const places = (k: string, label: string) => test(k, /^(?=.*[A-Za-z])[A-Za-z0-9 .,&'()/-]{2,200}$/, `${label} must be 2 to 200 characters: letters, numbers and , . & ( ) / -`);
  const note = (k: string) => set(k, vMaxLen(f[k], 500, "Remarks"));

  /* ownership */
  set("ownerName", vParty(f.ownerName, "Owner name", { required: false }));
  if (has("ownerContact")) set("ownerContact", vMobileReq(f.ownerContact, "Contact number"));
  set("ownerAddress", vText(f.ownerAddress, "Owner address", { min: 10, max: 250, required: false, re: /[A-Za-z]/, reMsg: "Enter a proper owner address" }));

  /* finance */
  set("financier", vParty(f.financier, "Financier name", { required: false }));
  test("loanAccountNo", /^[A-Za-z0-9/-]{5,30}$/, "Loan account number must be 5 to 30 letters, numbers, - or /");
  money("loanAmount", "Loan amount", true);
  whole("emiTenure", "EMI tenure", 1, 360);
  whole("balanceMonths", "Balance months", 0, 360);
  money("emiAmount", "EMI amount");
  whole("emiDeductionDate", "EMI deduction day", 1, 31);
  money("outstandingPrincipal", "Outstanding principal");
  if (f.ownership === "Company-owned") money("assetValue", "Asset value", true);
  if (has("balanceMonths") && has("emiTenure") && Number(f.balanceMonths) > Number(f.emiTenure)) set("balanceMonths", "Balance months cannot exceed EMI tenure");
  if (has("loanAmount")) {
    if (Number(f.emiAmount) > Number(f.loanAmount)) set("emiAmount", "EMI amount cannot exceed the loan amount");
    if (Number(f.outstandingPrincipal) > Number(f.loanAmount)) set("outstandingPrincipal", "Outstanding principal cannot exceed the loan amount");
  }
  if (f.hypothecationStatus === "Loan closed") {
    if (Number(f.outstandingPrincipal) > 0) set("outstandingPrincipal", "Must be 0 when the loan is closed");
    if (Number(f.balanceMonths) > 0) set("balanceMonths", "Must be 0 when the loan is closed");
  }

  /* documents */
  test("rcNo", /^[A-Za-z0-9 /-]{5,25}$/, "RC number must be 5 to 25 letters, numbers, spaces, - or /");
  test("insuranceNo", /^[A-Za-z0-9 /-]{5,40}$/, "Policy number must be 5 to 40 letters, numbers, spaces, - or /");
  money("insurancePremium", "Insurance premium", true);
  date("permitExpiry", "Permit expiry date");
  date("fitnessExpiry", "Fitness expiry date");
  date("insuranceStart", "Insurance start date");
  date("insuranceExpiry", "Insurance expiry date");
  date("roadTaxExpiry", "Road tax expiry date");
  date("pucExpiry", "PUC expiry date");
  date("cityPolicePermitExpiry", "City police permit expiry date");
  date("tempPermitExpiry", "Temporary permit expiry date");
  date("labourLicenceExpiry", "Labour licence expiry date");
  if (has("insuranceStart") && has("insuranceExpiry") && s(f.insuranceExpiry) <= s(f.insuranceStart)) set("insuranceExpiry", "Expiry date must be after the start date");
  places("permitDistricts", "Permit districts");
  places("tempPermitCities", "Cities");
  places("tempPermitDistricts", "Districts");
  places("tempPermitState", "State");
  if (!has("tempPermitExpiry") && ["tempPermitCities", "tempPermitDistricts", "tempPermitState", "tempPermitDoc"].some(has))
    set("tempPermitExpiry", "Enter the temporary permit expiry date");

  /* photographs, office use */
  test("duration", /^\d{1,3}\s*(days?|months?|years?)$/i, "Enter duration like 12 months or 2 years");
  date("inductionDate", "Induction date");
  if (has("inductionDate") && has("regDate") && s(f.inductionDate) < s(f.regDate)) set("inductionDate", "Induction date cannot be before the registration date");
  set("client", vText(f.client, "Client / location", { max: 100, required: false }));
  set("route", vText(f.route, "Route", { max: 100, required: false }));
  money("monthlyRental", "Monthly amount", true);
  test("rentalDuration", /^\d{1,3}\s*(days?|months?|years?)$/i, "Enter duration like 12 months or 2 years");
  [["gps", "gpsDeviceNo", "GPS ID"], ["cctv", "cctvDeviceNo", "CCTV ID"], ["rfid", "rfidNo", "RFID ID"]].forEach(([flag, k, label]) => {
    if (f[flag] === "Yes") test(k, /^[A-Za-z0-9/-]{4,30}$/, `${label} must be 4 to 30 letters, numbers, - or /`);
  });

  /* tools, first aid, maintenance */
  Object.keys(f).forEach((k) => {
    if (k.startsWith("toolDate_") && f[k.replace("toolDate_", "tool_")] === "Yes") date(k, "Handover date", true);
    if (k.startsWith("faValid_") && f[k.replace("faValid_", "fa_")] === "Yes") date(k, "Valid until date");
    if (k.startsWith("m_")) date(k, "Date", true);
  });
  date("toolsInspectionDate", "Inspection date", true);
  date("aidInspectionDate", "Inspection date", true);
  note("toolsRemarks");
  note("aidRemarks");

  return out;
}
