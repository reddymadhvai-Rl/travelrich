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

/* ---------- API endpoints (relative to BASE_URL) – every URL used by the app lives here ---------- */
const crud = (base) => ({
  create: `${base}/create`,
  list: `${base}/list`,
  update: (id) => `${base}/update/${id}`,
  remove: (id) => `${base}/delete/${id}`,
  getById: (id) => `${base}/getById/${id}`,
});

export const ENDPOINTS = {
  auth: {
    login: "/auth/login",
    forgotPassword: "/auth/forgot-password",
    verifyResetOtp: "/auth/verify-reset-otp",
    resetPassword: "/auth/reset-password",
    changePassword: "/auth/change-password",
  },
  /* Master Data – same 5 calls each: create, list, update/:id, delete/:id, getById/:id */
  fuelTypes: crud("/admin/fuelTypes"),
  vehicleCategory: crud("/admin/vehicleCategory"),
  vehicleMake: crud("/admin/vehicleMake"),
  expenseHeads: crud("/admin/expenseHeads"),
  leaveTypes: crud("/admin/leaveTypes"),
  supportTitles: crud("/admin/supportTitles"),
  siteLocation: crud("/admin/siteLocation"),
  /* Fleet modules (slices in redux/features/<module>) */
  vehicles: crud("/admin/vehicles"),
  drivers: crud("/admin/drivers"),
  companies: crud("/admin/companies"),
};
