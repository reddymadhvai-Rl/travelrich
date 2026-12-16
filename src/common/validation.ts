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
export const vAadhaar = (v) => (!s(v) || /^[2-9]\d{11}$/.test(s(v).replace(/\s/g, "")) ? "" : "Aadhaar must be exactly 12 digits");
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

/* ---------- Marital Status / Blood Group masters ---------- */
export const vMaritalStatus = (v) =>
  vText(v, "Marital status", { min: 2, max: 30, re: /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/, reMsg: "Marital status can contain only letters, spaces and hyphens" });
export const vBloodGroup = (v) => {
  if (!s(v)) return "Blood group is required";
  return /^(A|A1|A2|B|AB|A1B|A2B|O)[+-]$/.test(s(v).toUpperCase()) ? "" : "Enter a valid blood group (e.g. A+, B-, AB+, O-)";
};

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
