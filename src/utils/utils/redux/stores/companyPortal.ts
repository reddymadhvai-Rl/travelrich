import Cookies from "js-cookie";
import { createStore } from "./masterStore";
import { isoDay } from "./fleetStore";

/* =====================================================================
   Company portal – DUMMY data (front-end only). Replace with a real API later.
   ===================================================================== */

/* demo company logins – shown on the login page */
export const COMPANY_ACCOUNTS = [
  { id: 3, company: "TechNova Pvt Ltd", contact: "Kiran Rao", email: "technova@company.com", password: "Company@123" },
  { id: 2, company: "Sri Lakshmi Travels", contact: "Lakshmi Narayana", email: "srilakshmi@company.com", password: "Company@123" },
  { id: 1, company: "Travel Rich Pvt Ltd", contact: "Madhavi", email: "travelrich@company.com", password: "Company@123" },
];

const KEY = "travel-company";
export const getCompanySession = () => { try { return JSON.parse(Cookies.get(KEY)); } catch { return null; } };
export const companyLogin = (email, password) => {
  const a = COMPANY_ACCOUNTS.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase() && x.password === password);
  if (!a) return null;
  const { password: _p, ...session } = a;
  Cookies.set(KEY, JSON.stringify(session), { expires: 1, sameSite: "Strict" as const });
  return session;
};
export const companyLogout = () => Cookies.remove(KEY);

/* vehicles assigned to a company (admin manages this from  Companies → Assign Vehicles) */
const as = (id, company, vehicleNo, off) => ({ id, company, vehicleNo, assignedOn: isoDay(off), status: "Active" });
export const assignStore = createStore([
  as(1, "TechNova Pvt Ltd", "TS 12 UG 6070", -60),
  as(2, "TechNova Pvt Ltd", "AP 09 TF 2210", -60),
  as(3, "TechNova Pvt Ltd", "TS 06 UH 1100", -20),
  as(4, "Sri Lakshmi Travels", "TS 08 UB 4521", -45),
  as(5, "Sri Lakshmi Travels", "TS 10 UC 3344", -30),
  as(6, "Travel Rich Pvt Ltd", "TS 09 UA 1234", -90),
  as(7, "Travel Rich Pvt Ltd", "TS 07 UD 9012", -90),
  as(8, "Travel Rich Pvt Ltd", "TS 09 UE 5566", -10),
  as(9, "Green Valley School", "AP 28 TC 7788", -120),
]);
