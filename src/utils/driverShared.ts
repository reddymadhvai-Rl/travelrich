import { toDuration, vPerson, vMobileReq, vAadhaar, vPan, vText, vNumber, vOptEmail, vOneOf, vDob, vNotFuture, vIfsc, vMicr, vAccountNo } from "../common/validation";

/* Dinesh Travels – Driver Profile Details & Documents form. One place for the field list, validation and row shape,
   used by the Drivers list (pages/Drivers.jsx), the Add / Edit page (DriverForm.jsx) and the Details page. */
export const GENDERS = ["Male", "Female", "Other"];
export const MARITAL = ["Single", "Married", "Divorced", "Widowed", "Other"];
export const DL_TYPES = ["Transport", "Non Transport", "Transport & Non Transport"];
export const WORKING_DAYS = ["22 days", "26 days", "30 days"];
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];

export const digits = (v) => String(v ?? "").replace(/[\s-]/g, "");
export const day = (v) => (v ? String(v).slice(0, 10) : "");
export const ageOf = (dob) => {
  if (!dob) return "";
  const b = new Date(`${day(dob)}T00:00:00`);
  if (Number.isNaN(b.getTime())) return "";
  const t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
  return a >= 0 ? String(a) : "";
};

/* document uploads – kept in the form as file lists ({ name, url, file }[]) */
export const FILE_KEYS = ["addressProofFile", "aadhaarFile", "panFile", "drivingLicenceFile", "bankProofFile", "emergencyAadhaarFile", "medicalCertificateFile", "policeVerificationFile"];

/* every field the form stores (age is calculated from date of birth, not sent) */
export const EMPTY = {
  name: "", dateOfBirth: "", age: "", gender: "", bloodGroup: "", maritalStatus: "", fatherSpouseName: "", nationality: "Indian", religion: "",
  mobileNumber: "", alternateNumber: "", email: "", permanentAddress: "", presentAddress: "",
  aadhaarNumber: "", panNumber: "", drivingLicenceNumber: "", drivingLicenceType: "", drivingLicenceExpiry: "", badgeNumber: "",
  accountNumber: "", accountHolderName: "", ifscCode: "", micrCode: "", bankNameBranchAddress: "",
  dateOfJoining: "", workLocation: "", workingDays: "", salary: "", status: "Active",
  previousCompany: "", designation: "", periodOfService: "", reasonForLeaving: "", totalExperience: "",
  emergencyName: "", emergencyRelationship: "", emergencyContactNumber: "", emergencyAddress: "", emergencyAadhaarNumber: "",
  inductionDate: "", authorisedPerson: "", approvedDate: "", approvedBy: "",
  uniformHandoverDate: "", idCardHandoverDate: "",
};
const DATE_KEYS = ["dateOfBirth", "drivingLicenceExpiry", "dateOfJoining", "inductionDate", "approvedDate", "uniformHandoverDate", "idCardHandoverDate"];

export const initialOf = (d) => {
  const o = Object.fromEntries(Object.entries(EMPTY).map(([k, v]) => [k, d?.[k] ?? v]));
  DATE_KEYS.forEach((k) => { o[k] = day(o[k]); });
  o.age = ageOf(o.dateOfBirth);
  FILE_KEYS.forEach((k) => { o[k] = Array.isArray(d?.[k]) ? d[k] : []; }); /* documents are kept as file lists */
  return o;
};

export const toBody = (d) => {
  const o = { ...d };
  delete o.age;
  o.mobileNumber = digits(d.mobileNumber); o.alternateNumber = digits(d.alternateNumber); o.emergencyContactNumber = digits(d.emergencyContactNumber);
  o.aadhaarNumber = String(d.aadhaarNumber ?? "").replace(/\s/g, ""); o.emergencyAadhaarNumber = String(d.emergencyAadhaarNumber ?? "").replace(/\s/g, "");
  o.panNumber = String(d.panNumber ?? "").toUpperCase(); o.ifscCode = String(d.ifscCode ?? "").toUpperCase();
  if (toDuration(d.periodOfService)) o.periodOfService = toDuration(d.periodOfService); // "2.5 yrs" -> "2 years 6 months"
  if (toDuration(d.totalExperience)) o.totalExperience = toDuration(d.totalExperience);
  o.accountNumber = String(d.accountNumber ?? "").replace(/\s/g, ""); o.micrCode = String(d.micrCode ?? "").replace(/\s/g, "");
  return o;
};

/* experience may be typed as 2, 2 yrs, 2 years, 2.5 years, 2/6 years or 2 years 3 months */
const vDuration = (v, label) => (!String(v ?? "").trim() || toDuration(v) ? "" : `${label}: enter like 2 years, 2.5 years, 2/6 years or 2 years 3 months`);
const opt = (v, label, max = 100, min = 2) => vText(v, label, { min, max, required: false });
const letters = (v, label) => vText(v, label, { min: 2, max: 40, required: false, re: /^[A-Za-z ]+$/, reMsg: `${label} can contain only letters and spaces` });

/* `others` = every other driver (the one being edited is left out) – for the duplicate checks */
export const validateDriver = (f, others = []) => {
  const mob = digits(f.mobileNumber);
  const alt = digits(f.alternateNumber);
  const aad = String(f.aadhaarNumber ?? "").replace(/\s/g, "");
  return {
    name: vPerson(f.name, "Driver name"),
    fatherSpouseName: vPerson(f.fatherSpouseName, "Father's / Spouse's name", false),
    dateOfBirth: vDob(f.dateOfBirth),
    gender: f.gender ? vOneOf(f.gender, GENDERS, "Gender") : "",
    nationality: letters(f.nationality, "Nationality"),
    religion: letters(f.religion, "Religion"),
    mobileNumber: vMobileReq(f.mobileNumber, "Contact number") || (mob && others.some((x) => digits(x.mobileNumber) === mob) ? "Contact number already exists" : ""),
    alternateNumber: vMobileReq(f.alternateNumber, "Alternate contact number", false) || (alt && alt === mob ? "Alternate number must be different from contact number" : ""),
    email: vOptEmail(f.email),
    permanentAddress: vText(f.permanentAddress, "Permanent address", { min: 5, max: 250, required: false }),
    presentAddress: vText(f.presentAddress, "Present address", { min: 5, max: 250, required: false }),
    aadhaarNumber: vAadhaar(f.aadhaarNumber) || (aad && others.some((x) => String(x.aadhaarNumber ?? "").replace(/\s/g, "") === aad) ? "Aadhaar number already exists" : ""),
    panNumber: vPan(String(f.panNumber ?? "").trim().toUpperCase()),
    drivingLicenceNumber: vText(f.drivingLicenceNumber, "Driving licence number", { min: 5, max: 25, required: false, re: /^[A-Za-z0-9 -]+$/, reMsg: "Licence number can contain only letters, numbers, spaces and -" }),
    badgeNumber: opt(f.badgeNumber, "Badge number", 30, 1),
    accountNumber: vAccountNo(f.accountNumber),
    accountHolderName: vPerson(f.accountHolderName, "Account holder name", false),
    ifscCode: vIfsc(f.ifscCode),
    micrCode: vMicr(f.micrCode),
    bankNameBranchAddress: vText(f.bankNameBranchAddress, "Bank name, branch name & address", { min: 5, max: 300, required: false }),
    dateOfJoining: vNotFuture(f.dateOfJoining, "Date of joining"),
    workLocation: opt(f.workLocation, "Site / work location"),
    workingDays: f.workingDays ? vOneOf(f.workingDays, WORKING_DAYS, "No. of working days") : "",
    salary: vNumber(f.salary, "Salary", { min: 0, max: 9999999 }),
    status: vOneOf(f.status, ["Active", "Inactive"]),
    previousCompany: opt(f.previousCompany, "Previous organisation name"),
    designation: opt(f.designation, "Designation", 60),
    periodOfService: vDuration(f.periodOfService, "Period of service"),
    reasonForLeaving: opt(f.reasonForLeaving, "Reason for leaving", 250),
    totalExperience: vDuration(f.totalExperience, "Total work experience"),
    emergencyName: vPerson(f.emergencyName, "Emergency contact name", false),
    emergencyRelationship: letters(f.emergencyRelationship, "Relationship"),
    emergencyContactNumber: vMobileReq(f.emergencyContactNumber, "Emergency contact number", false),
    emergencyAddress: vText(f.emergencyAddress, "Emergency contact address", { min: 5, max: 250, required: false }),
    emergencyAadhaarNumber: vAadhaar(f.emergencyAadhaarNumber),
    inductionDate: vNotFuture(f.inductionDate, "Date of induction"),
    authorisedPerson: opt(f.authorisedPerson, "Authorised person", 100),
    approvedDate: vNotFuture(f.approvedDate, "Approved date"),
    approvedBy: opt(f.approvedBy, "Approved by", 100),
    uniformHandoverDate: vNotFuture(f.uniformHandoverDate, "Uniform handover date"),
    idCardHandoverDate: vNotFuture(f.idCardHandoverDate, "ID card handover date"),
  };
};
