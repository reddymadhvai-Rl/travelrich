/* In dev (npm run dev) requests go to "/api/v1" and Vite's proxy forwards them
   to the real server, so there is no CORS error.
   In production (npm run build) the full URL is used, so the backend must
   allow your website's domain in its CORS settings. */
const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "/api/v1"
    : "https://travelrich.189.72.147.231.sslip.io/api/v1");

export default BASE_URL;

export const DRIVER_CITY = true;

/* Host that serves uploaded files (receipts etc.: "uploads/expenses/xxx.pdf"). In dev the API is proxied, so set
   VITE_FILE_URL (or it falls back to the live server). */
export const FILE_BASE_URL: string =
  import.meta.env.VITE_FILE_URL ||
  (/^https?:\/\//i.test(BASE_URL) ? new URL(BASE_URL).origin : "https://travelrich.189.72.147.231.sslip.io");

/* Google Places key (Site Location Name suggestions). It is visible in the browser, so restrict it in Google Cloud:
   Application restriction = your website domains, API restriction = Places API (New). */
export const GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "AIzaSyARfJOBVNuKw_5T0Hs1mH90CA3f-dXFyjc";

/* ---------- API endpoints (relative to BASE_URL) – every URL used by the app lives here ---------- */
const crud = (base) => ({
  create: `${base}/create`,
  list: `${base}/list`,
  update: (id) => `${base}/update/${id}`,
  remove: (id) => `${base}/delete/${id}`,
});

export const ENDPOINTS = {
  auth: {
    login: "/auth/login",
    forgotPassword: "/auth/forgot-password",
    verifyResetOtp: "/auth/verify-reset-otp",
    resetPassword: "/auth/reset-password",
    changePassword: "/auth/change-password",
    getUsers: "/auth/getUsers", // POST { roleId: "" } -> [{ id, mobile, name }]  (admin, supervisor, driver)
  },
  /* Employees: create / update are multipart form data; list is POST */
  employees: {
    create: "/admin/employees/create",
    list: "/admin/employees/list",
    getById: (id) => `/admin/employees/getById/${id}`,
    update: (id) => `/admin/employees/update/${id}`,
    remove: (id) => `/admin/employees/delete/${id}`,
    assignCompany: "/admin/employees/assignCompany", // POST { userId, companyIds }
    assignedCompany: (userId) => `/admin/employees/getAssignedCompany/${userId}`,
  },
  /* Vehicles: create (POST), update/:id (PUT), list (POST), getById/:id (GET) */
  vehicles: {
    create: "/admin/vehicles/create",
    list: "/admin/vehicles/list",
    getById: (id) => `/admin/vehicles/getById/${id}`,
    update: (id) => `/admin/vehicles/update/${id}`,
    remove: (id) => `/admin/vehicles/delete/${id}`,
    /* GET / PUT one section: ownership | finance | documents | maintenance | photos | office-use | first-aid | tools */
    section: (id, name) => `/admin/vehicles/${id}/${name}`,
    fuel: {
      create: (vid) => `/admin/vehicles/${vid}/fuel-logs`, // POST
      list: (vid) => `/admin/vehicles/${vid}/fuel-logs/list`, // POST
      byId: (vid, id) => `/admin/vehicles/${vid}/fuel-logs/${id}`, // GET | PUT | DELETE
    },
  },
  /* Branches: create (POST), list (POST), getById/:id (GET), update/:id (PUT), delete/:id */
  branches: { ...crud("/admin/branches"), getById: (id) => `/admin/branches/getById/${id}` },
  states: crud("/admin/states"), // Master Data -> States; Branches use stateId
  /* Master Data – same 4 calls each: create, list, update/:id, delete/:id */
  fuelTypes: crud("/admin/fuelTypes"),
  responseTypes: { ...crud("/admin/responseTypes"), getById: (id) => `/admin/responseTypes/getById/${id}` },
  /* Vehicle Checklist (no /admin prefix). getById is GET /vehicle-checklists/:id */
  vehicleChecklists: {
    ...crud("/vehicle-checklists"),
    getById: (id) => `/vehicle-checklists/${id}`,
    options: "/vehicle-checklists/options",
    history: "/vehicle-checklists/admin/history",
    historyDetail: "/vehicle-checklists/admin/history/detail",
  },
  challanTypes: { ...crud("/admin/challanTypes"), getById: (id) => `/admin/challanTypes/getById/${id}` },
  /* Challans: create / update are multipart form data; list is POST */
  challans: { ...crud("/admin/challans"), getById: (id) => `/admin/challans/getById/${id}` },
  vehicleCategory: crud("/admin/vehicleCategory"),
  vehicleMake: crud("/admin/vehicleMake"),
  /* Vehicle Model: create / update take { vehicleMakeId, name, status }; also getById/:id (GET) */
  vehicleModels: { ...crud("/admin/vehicleModels"), getById: (id) => `/admin/vehicleModels/getById/${id}` },
  expenseHeads: crud("/admin/expenseHeads"),
  expenseSubCategories: crud("/admin/expenseSubCategory"),
  expenseCategories: crud("/admin/expenseCategory"),
  leaveTypes: crud("/admin/leaveTypes"),
  supportTitles: crud("/admin/supportTitles"),
  siteLocation: crud("/admin/siteLocation"),
  spareDrivers: { ...crud("/admin/spareDrivers"), getById: (id) => `/admin/spareDrivers/getById/${id}` },
  /* Route Locations (Master Data -> Routes): create (POST), list (POST, filters search / status / branchId), getById/:id, update/:id (PUT), delete/:id */
  routeLocation: { ...crud("/admin/routeLocation"), getById: (id) => `/admin/routeLocation/getById/${id}` },
  /* Trips (admin / supervisor): create (POST), list (POST), getById/:id, update/:id (PUT) and delete/:id – the last two only before the trip is started.
     The driver app uses /trips/driver/today | upcoming | completed | start/:id | end/:id (not used by this web panel). */
  trips: { ...crud("/trips"), getById: (id) => `/trips/getById/${id}`, locations: "/trips/locations" },
  maritalStatuses: crud("/admin/maritalStatuses"),
  /* Expenses: create / update are multipart form data (receipts = files); updateStatus { status: 2 Approve | 3 Reject, remarks } */
  expenses: {
    create: "/expenses/create",
    list: "/expenses/expenses_list",
    getById: (id) => `/expenses/getById/${id}`,
    update: (id) => `/expenses/update/${id}`,
    remove: (id) => `/expenses/delete/${id}`,
    updateStatus: (id) => `/expenses/updateStatus/${id}`,
  },
  /* Leaves: list (POST), getById (GET), updateStatus/:id (POST  { status: 1 | 2, rejectedReason }) */
  leaves: {
    list: "/admin/leaves/list",
    getById: (id) => `/leaves/getById/${id}`,
    updateStatus: (id) => `/admin/leaves/updateStatus/${id}`,
  },
  /* Attendance (admin): daily (POST), employee-monthly (POST), monthly-summary (POST). Dates are "dd-MM-yyyy". */
  attendance: {
    daily: "/admin/attendance/daily",
    employeeMonthly: "/admin/attendance/employee-monthly",
    monthlySummary: "/admin/attendance/monthly-summary",
  },
  bloodGroups: { list: "/admin/bloodGroups/list" }, // view only – no create / update / delete
  companyTypes: crud("/admin/companyTypes"),
  /* Companies: getById is GET /companies/:id */
  companies: { ...crud("/companies"), getById: (id) => `/companies/${id}` },
  licenseTypes: crud("/admin/licenseTypes"),
  /* Bookings: create, list (POST), getById/:id (GET), update/:id (PUT), delete/:id */
  bookings: { ...crud("/admin/bookings"), getById: (id) => `/admin/bookings/getById/${id}` },
  packageTypes: { ...crud("/admin/packageTypes"), getById: (id) => `/admin/packageTypes/getById/${id}` },
  bookingStatus: { list: "/admin/bookingStatus/list" }, // view only
  salaryTypes: crud("/admin/salaryTypes"),
  /* Quotations: create, list (POST), getById/:id, update/:id, delete/:id */
  quotations: { ...crud("/admin/quotations"), getById: (id) => `/admin/quotations/getById/${id}` },
  /* Seating Capacity and Tax Statement: create, list (POST), getById/:id, update/:id, delete/:id */
  seatingCapacity: { ...crud("/admin/seatingCapacity"), getById: (id) => `/admin/seatingCapacity/getById/${id}` },
  tax: { ...crud("/admin/tax"), getById: (id) => `/admin/tax/getById/${id}` },
};
