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
