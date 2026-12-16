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
  },
  /* Master Data – same 4 calls each: create, list, update/:id, delete/:id */
  fuelTypes: crud("/admin/fuelTypes"),
  vehicleCategory: crud("/admin/vehicleCategory"),
  vehicleMake: crud("/admin/vehicleMake"),
  expenseHeads: crud("/admin/expenseHeads"),
  expenseSubCategories: crud("/admin/expenseSubCategory"),
  expenseCategories: crud("/admin/expenseCategory"),
  leaveTypes: crud("/admin/leaveTypes"),
  supportTitles: crud("/admin/supportTitles"),
  siteLocation: crud("/admin/siteLocation"),
  maritalStatuses: crud("/admin/maritalStatuses"),
  bloodGroups: { list: "/admin/bloodGroups/list" }, // view only – no create / update / delete
  companyTypes: crud("/admin/companyTypes"),
  licenseTypes: crud("/admin/licenseTypes"),
  salaryTypes: crud("/admin/salaryTypes"),
};
