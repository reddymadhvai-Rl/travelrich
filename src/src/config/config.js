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

/* The drivers API does not accept / return `city` yet ("property city should not exist").
   Add `city` (optional string) to the backend CreateDriverDto / UpdateDriverDto, the Driver entity and the list
   response, then set this to true – the City field, table column, filter and request value all switch on together. */
export const DRIVER_CITY = true; /* backend now supports city */
