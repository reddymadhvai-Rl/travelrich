import { vPerson, vMobileReq, vAadhaar, vPan, vText, vNumber, vOptEmail, vOneOf, vDob, vNotFuture, vIfsc, vMicr, vAccountNo } from "../utils/validation.js";

/* Dinesh Travels – Employee Bio-Data form. One place for the field list, validation and API body,
   used by the Drivers list (pages/Drivers.jsx), the Add / Edit page (DriverForm.jsx) and the Details page. */
export const GENDERS = ["Male", "Female", "Other"];
export const MARITAL = ["Single", "Married"];
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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

/* every field the form stores (age is calculated from date of birth, not sent) */
export const EMPTY = {
  name: "", fatherSpouseName: "", dateOfBirth: "", age: "", gender: "", maritalStatus: "", bloodGroup: "", nationality: "Indian", religion: "",
  mobileNumber: "", alternateNumber: "", email: "", permanentAddress: "", presentAddress: "",
  aadhaarNumber: "", panNumber: "",
  dateOfJoining: "", workLocation: "",
  previousCompany: "", designation: "", periodOfService: "", reasonForLeaving: "",
  emergencyName: "", emergencyRelationship: "", emergencyContactNumber: "", emergencyAddress: "",
  accountHolderName: "", accountNumber: "", ifscCode: "", micrCode: "", bankName: "", branchName: "", branchAddress: "",
  place: "", declarationDate: "", salary: "", status: "Active",
};

export const initialOf = (d) => {
  const o = Object.fromEntries(Object.entries(EMPTY).map(([k, v]) => [k, d?.[k] ?? v]));
  o.dateOfBirth = day(o.dateOfBirth); o.dateOfJoining = day(o.dateOfJoining); o.declarationDate = day(o.declarationDate);
  o.age = ageOf(o.dateOfBirth);
  /* older records stored one combined "branchNameAddress" – show it under Branch Address so nothing is lost */
  if (!o.branchAddress && d?.branchNameAddress) o.branchAddress = d.branchNameAddress;
  return o;
};

export const toBody = (d) => ({
  name: d.name, fatherSpouseName: d.fatherSpouseName, dateOfBirth: d.dateOfBirth, gender: d.gender, maritalStatus: d.maritalStatus,
  bloodGroup: d.bloodGroup, nationality: d.nationality, religion: d.religion,
  mobileNumber: digits(d.mobileNumber), alternateNumber: digits(d.alternateNumber), email: d.email,
  permanentAddress: d.permanentAddress, presentAddress: d.presentAddress,
  aadhaarNumber: String(d.aadhaarNumber ?? "").replace(/\s/g, ""), panNumber: String(d.panNumber ?? "").toUpperCase(),
  dateOfJoining: d.dateOfJoining, workLocation: d.workLocation,
  previousCompany: d.previousCompany, designation: d.designation, periodOfService: d.periodOfService, reasonForLeaving: d.reasonForLeaving,
  emergencyName: d.emergencyName, emergencyRelationship: d.emergencyRelationship, emergencyContactNumber: digits(d.emergencyContactNumber), emergencyAddress: d.emergencyAddress,
  accountHolderName: d.accountHolderName, accountNumber: String(d.accountNumber ?? "").replace(/\s/g, ""), ifscCode: String(d.ifscCode ?? "").toUpperCase(),
  micrCode: String(d.micrCode ?? "").replace(/\s/g, ""), bankName: d.bankName, branchName: d.branchName, branchAddress: d.branchAddress,
  place: d.place, declarationDate: d.declarationDate, salary: d.salary, status: d.status === "Active",
});

const opt = (v, label, max = 100, min = 2) => vText(v, label, { min, max, required: false });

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
    maritalStatus: f.maritalStatus ? vOneOf(f.maritalStatus, MARITAL, "Marital status") : "",
    bloodGroup: f.bloodGroup ? vOneOf(f.bloodGroup, BLOOD_GROUPS, "Blood group") : "",
    nationality: vText(f.nationality, "Nationality", { min: 2, max: 40, required: false, re: /^[A-Za-z ]+$/, reMsg: "Nationality can contain only letters and spaces" }),
    religion: vText(f.religion, "Religion", { min: 2, max: 40, required: false, re: /^[A-Za-z ]+$/, reMsg: "Religion can contain only letters and spaces" }),
    mobileNumber: vMobileReq(f.mobileNumber, "Mobile number") || (mob && others.some((x) => digits(x.mobileNumber) === mob) ? "Mobile number already exists" : ""),
    alternateNumber: vMobileReq(f.alternateNumber, "Alternate number", false) || (alt && alt === mob ? "Alternate number must be different from mobile number" : ""),
    email: vOptEmail(f.email),
    permanentAddress: vText(f.permanentAddress, "Permanent address", { min: 5, max: 250, required: false }),
    presentAddress: vText(f.presentAddress, "Present address", { min: 5, max: 250, required: false }),
    aadhaarNumber: vAadhaar(f.aadhaarNumber) || (aad && others.some((x) => String(x.aadhaarNumber ?? "").replace(/\s/g, "") === aad) ? "Aadhaar number already exists" : ""),
    panNumber: vPan(String(f.panNumber ?? "").trim().toUpperCase()),
    dateOfJoining: vNotFuture(f.dateOfJoining, "Date of joining"),
    workLocation: opt(f.workLocation, "Work location / site"),
    previousCompany: opt(f.previousCompany, "Previous company name"),
    designation: opt(f.designation, "Designation", 60),
    periodOfService: opt(f.periodOfService, "Period of service", 60, 1),
    reasonForLeaving: opt(f.reasonForLeaving, "Reason for leaving", 250),
    emergencyName: vPerson(f.emergencyName, "Emergency contact name", false),
    emergencyRelationship: vText(f.emergencyRelationship, "Relationship", { min: 2, max: 40, required: false, re: /^[A-Za-z ]+$/, reMsg: "Relationship can contain only letters and spaces" }),
    emergencyContactNumber: vMobileReq(f.emergencyContactNumber, "Emergency contact number", false),
    emergencyAddress: vText(f.emergencyAddress, "Emergency contact address", { min: 5, max: 250, required: false }),
    accountHolderName: vPerson(f.accountHolderName, "Account holder name", false),
    accountNumber: vAccountNo(f.accountNumber),
    ifscCode: vIfsc(f.ifscCode),
    micrCode: vMicr(f.micrCode),
    bankName: opt(f.bankName, "Bank name"),
    branchName: opt(f.branchName, "Branch name"),
    branchAddress: vText(f.branchAddress, "Branch address", { min: 5, max: 250, required: false }),
    place: opt(f.place, "Place", 60),
    declarationDate: vNotFuture(f.declarationDate, "Declaration date"),
    salary: vNumber(f.salary, "Salary", { min: 0, max: 9999999 }),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  };
};
