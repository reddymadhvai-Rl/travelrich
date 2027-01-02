import api from "../../utils/axiosInstance";
import { ENDPOINTS, FILE_BASE_URL } from "../../config/config";
import { GENDERS } from "../../utils/driverShared";

/* Employees (API: /admin/employees/create, list, getById/:id, update/:id, delete/:id) */
export const ROLES = ["Admin", "Supervisor", "Driver"]; // roleId 1, 2, 3
export const DUTY_TYPES = ["In Office", "Out Office", "Both"]; // dutyType 1, 2, 3
export const roleIdOf = (name: string) => ROLES.indexOf(name) + 1;

/* form field name -> API name (text fields) */
const TEXT_FIELDS: Record<string, string> = {
  employeeId: "EmployeeId", name: "name", password: "password", dateOfBirth: "dateOfBirth", fatherSpouseName: "fatherOrSpouseName",
  nationality: "nationality", religion: "religion", mobileNumber: "mobile", alternateNumber: "alternateMobile", email: "email",
  permanentAddress: "permanentAddress", aadhaarNumber: "aadhaarNumber", panNumber: "panNumber",
  drivingLicenceNumber: "drivingLicenceNumber", drivingLicenceExpiry: "drivingLicenceExpiryDate", badgeNumber: "badgeNumber",
  accountNumber: "accountNumber", accountHolderName: "accountHolderName", ifscCode: "ifscCode", micrCode: "micrCode",
  bankName: "bankName", bankBranch: "branchName", bankAddress: "bankAddress",
  uanNumber: "uanNumber", esiNumber: "esiNumber",
  dateOfJoining: "dateOfJoining", workingDays: "noOfWorkingDays", salary: "salary",
  previousCompany: "previousOrganisationName", designation: "previousDesignation", periodOfService: "periodOfService",
  reasonForLeaving: "reasonForLeaving", totalExperience: "totalWorkExperience",
  emergencyName: "emergencyName", emergencyRelationship: "emergencyRelationship", emergencyContactNumber: "emergencyContactNumber",
  emergencyAadhaarNumber: "emergencyAadhaarNumber", emergencyAddress: "emergencyAddress",
  inductionDate: "dateOfInduction", authorisedPerson: "authorisedPersonName", authorisedPersonDesignation: "authorisedPersonDesignation",
  approvedDate: "approvedDate", approvedBy: "approvedBy",
  uniformHandoverDate: "uniformHandoverDate", idCardHandoverDate: "idCardHandoverDate",
};

/* form field name -> API file field name */
const FILE_FIELDS: Record<string, string> = {
  profilePhotoFile: "profilePhoto",
  aadhaarFile: "aadhaarDocument",
  addressProofFile: "presentAddressProof",
  panFile: "panDocument",
  drivingLicenceFile: "drivingLicenceDocument",
  bankProofFile: "cancelledChequeDocument",
  emergencyAadhaarFile: "emergencyAadhaarProof",
  medicalCertificateFile: "medicalCertificate",
  policeVerificationFile: "policeVerificationCertificate",
};

/* the server gives either a full URL or "uploads/..." */
const fileUrl = (p: string) => (/^https?:\/\//i.test(p) ? p : `${FILE_BASE_URL}/${p.replace(/^\/+/, "")}`);
const savedFile = (p: any) => (typeof p === "string" && p
  ? [{ name: p.split("?")[0].split("/").pop()!.replace(/-\d{10,}-[0-9a-f-]{36}(?=\.)/i, ""), url: fileUrl(p) }] // short name: "profilePhoto.png" // no `file`, so it is not uploaded again
  : []);

/* form values + picked ids -> multipart body */
const toFormData = (f: any, ids: Record<string, any>) => {
  const fd = new FormData();
  const add = (k: string, v: any) => { if (v !== undefined && v !== null && v !== "") fd.append(k, String(v)); };
  Object.entries(TEXT_FIELDS).forEach(([key, apiName]) => add(apiName, f[key]));
  add("roleId", roleIdOf(f.userType));
  add("dutyType", DUTY_TYPES.indexOf(f.dutyType) + 1 || "");
  add("gender", GENDERS.indexOf(f.gender) + 1 || "");
  Object.entries(ids).forEach(([k, v]) => add(k, v)); // designationId, bloodGroupId, maritalStatusId, licenceTypeId, siteLocationId
  add("presentAddressSameAsPermanent", !!f.sameAddress);
  if (!f.sameAddress) add("presentAddress", f.presentAddress);
  add("status", f.status !== "Inactive");
  add("isFixed", f.isFixed === "True");
  add("isPfApplicable", f.isPfApplicable === "True"); // required: sent as "true" / "false" (multipart is text only)
  if (f.isPfApplicable === "True") add("pfNumber", f.pfNumber); // only when PF applies
  Object.entries(FILE_FIELDS).forEach(([key, apiName]) => {
    (f[key] || []).forEach((x: any) => { if (x.file) fd.append(apiName, x.file); });
  });
  return fd;
};
const multipart = { headers: { "Content-Type": "multipart/form-data" } };

/* API record -> form values (dropdowns that need the master lists are filled by the page) */
const toForm = (r: any) => {
  const o: any = {};
  Object.entries(TEXT_FIELDS).forEach(([key, apiName]) => { o[key] = String(r[apiName] ?? ""); });
  ["dateOfBirth", "drivingLicenceExpiry", "dateOfJoining", "inductionDate", "approvedDate", "uniformHandoverDate", "idCardHandoverDate"]
    .forEach((k) => { o[k] = o[k].slice(0, 10); });
  /* "branchName" can be the bank branch or the office branch; useEmployee tells them apart once the branches have loaded */
  o.password = ""; // never shown – blank keeps the current one
  o.userType = r.roleName || ROLES[r.roleId - 1] || "Driver";
  o.dutyType = DUTY_TYPES[r.dutyType - 1] || "";
  o.gender = GENDERS[r.gender - 1] || "";
  o.presentAddress = r.presentAddress || "";
  o.isFixed = r.isFixed === true || r.isFixed === "true" ? "True" : "False";
  o.pfNumber = String(r.pfNumber ?? "");
  /* older records have no flag: a saved PF number means PF applies */
  o.isPfApplicable = r.isPfApplicable === undefined || r.isPfApplicable === null
    ? (o.pfNumber ? "True" : "False")
    : r.isPfApplicable === true || r.isPfApplicable === "true" ? "True" : "False";
  o.status = r.status === false ? "Inactive" : "Active";
  Object.entries(FILE_FIELDS).forEach(([key, apiName]) => { o[key] = savedFile(r[apiName] || r[`${apiName}Url`] || r[`${apiName}Path`]); });
  if (!o.profilePhotoFile.length) o.profilePhotoFile = savedFile(r.profileImage);
  return o;
};

/* API row -> Manage Profiles row. Users without employee details have id = null, so authId is the unique key. */
const toRow = (r: any) => ({
  id: r.id,
  authId: r.authId,
  employeeId: r.EmployeeId || "",
  name: r.name || "",
  mobileNumber: r.mobile || "",
  email: r.email || "",
  userType: r.roleName || "",
  designationId: r.designationId,
  designationName: r.designationName || "",
  dateOfJoining: r.dateOfJoining || "",
  branchId: r.branchId,
  branchName: r.branchName || "",
  siteLocationId: r.siteLocationId,
  siteLocationName: r.siteLocationName || "",
  dutyType: DUTY_TYPES[r.dutyType - 1] || "",
  isFixed: r.isFixed, // true / false, null when there are no employee details
  profileImage: r.profileImage || "",
  status: r.status === false ? "Inactive" : "Active",
});

/* NOTE: getById / update / delete take the employee's authId (login id), not `id` */
export const employeeApi = {
  /* every employee (loops through the server pages) – the screen filters / pages on the client */
  list: async (roleId: number | "" = "") => {
    const out: any[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      /* do not send empty filters: the server rejects dutyType: "" */
      const { data } = await api.post(ENDPOINTS.employees.list, { page, limit: 100, search: "", pagination: true, ...(roleId ? { roleId } : {}) });
      out.push(...(data.data || []));
      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);
    return out.map(toRow);
  },
  /* { raw: server record, form: form values } */
  getById: async (id: any) => {
    const { data } = await api.get(ENDPOINTS.employees.getById(id));
    const body = data?.data || data;
    /* some servers nest the extra details / documents: bring them to the top level (top-level values win) */
    const raw: any = {};
    [body.documents, body.employeeDetails, body.details, body].forEach((part) => {
      Object.entries(part || {}).forEach(([k, v]) => { if (v !== null && v !== undefined) raw[k] = v; });
    });
    /* the bank "branchName" can sit in a nested part while the top level has the office branch name */
    const nested = [body.bankDetails, body.employeeDetails, body.details, body.documents].find((p) => p?.branchName)?.branchName;
    if (nested) raw.bankBranch = raw.bankBranch || nested;
    /* the office branch can arrive as an object instead of branchId */
    raw.branchId = raw.branchId ?? raw.branch?.id;
    if (raw.branch?.name) raw.officeBranchName = raw.branch.name;
    return { raw, form: toForm(raw) };
  },
  create: async (form: any, ids: any) => (await api.post(ENDPOINTS.employees.create, toFormData(form, ids), multipart)).data,
  update: async (id: any, form: any, ids: any) => (await api.put(ENDPOINTS.employees.update(id), toFormData(form, ids), multipart)).data,
  remove: async (id: any) => (await api.delete(ENDPOINTS.employees.remove(id))).data,
};