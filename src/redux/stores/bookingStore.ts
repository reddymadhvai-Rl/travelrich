import { createStore } from "./masterStore";
import { isoDay, fmtTime, fmtDate } from "../../utils/helpers";

/* ================= SAMPLE BOOKINGS ================= */

const seed = [
  {
    id: "BK-1021",
    invoiceNo: "DT-PI-1021",
    invoiceDate: isoDay(0),
    customer: "Sri Lakshmi Travels",
    customerAddress: "Hyderabad, Telangana",
    customerGst: "",
    customerPhone: "9989012345",
    customerEmail: "",
    from: "Hyderabad",
    to: "Tirupati",
    date: isoDay(0),
    endDate: isoDay(1),
    duration: "2 Days",
    startTime: "06:00", endTime: "21:00",
    operationMode: "AC",
    packageType: "8 hrs 80 kms",
    seatingCapacity: "7 Seater",
    amount: 18500,
    extraKmCharges: 0,
    extraHourCharges: 0,
    driverBatta: 500,
    vehicle: "TS 09 UA 1234",
    vehicleType: "Innova Crysta",
    driver: "Ramesh Kumar",
    tollCharges: 500,
    parkingCharges: 200,
    borderTax: 0,
    discount: 0,
    advance: 5000,
    paid: 13500,
    status: "Ongoing",
    notes: "Night halt at Tirupati",
  },
  {
    id: "BK-1022",
    invoiceNo: "DT-PI-1022",
    invoiceDate: isoDay(0),
    customer: "Rao Family",
    customerAddress: "Hyderabad",
    customerGst: "",
    customerPhone: "",
    customerEmail: "",
    from: "Hyderabad",
    to: "Srisailam",
    date: isoDay(1),
    endDate: isoDay(1),
    duration: "1 Day",
    startTime: "07:00", endTime: "19:00",
    operationMode: "AC",
    packageType: "8 hrs 80 kms",
    seatingCapacity: "6 Seater",
    amount: 9800,
    extraKmCharges: 0,
    extraHourCharges: 0,
    driverBatta: 300,
    vehicle: "TS 07 UD 9012",
    vehicleType: "Ertiga",
    driver: "Venkat Rao",
    tollCharges: 0,
    parkingCharges: 0,
    borderTax: 0,
    discount: 300,
    advance: 2000,
    paid: 3000,
    status: "Confirmed",
    notes: "Family trip",
  },
];

export const bookingStore = createStore(seed);
/* Master Data -> Packages */
export const packageStore = createStore([
  { id: 1, name: "4 hrs 40 kms", status: "Active" },
  { id: 2, name: "8 hrs 80 kms", status: "Active" },
  { id: 3, name: "12 hrs 100 kms", status: "Active" },
]);
export const activePackages = (rows) => rows.filter((p) => p.status !== "Inactive").map((p) => p.name);

/* fixed on every invoice - not editable from the screens */
export const TERMS = [
  "Per day, a minimum of 300 km is chargeable.",
  "The Package is inclusive of vehicle & fuel charges.",
  "For operations exceeding 12 hours per day, additional driver batta shall be applicable.",
  "GST @ 18% extra, if applicable.",
  "Toll, parking and state border taxes (if any) will be billed at actuals.",
  "Extra kilometre and extra hour charges will be applicable as per the above rates.",
  "The vehicle will be provided only after 50 % payment as per agreed terms.",
  "Cancellation as per company policy (48 hrs before - 50%, same day - 100%).",
];

/* ================= CALCULATIONS ================= */

export const packageTotal = (f) =>
  Number(f.amount || 0) + Number(f.extraKmCharges || 0) + Number(f.extraHourCharges || 0) + Number(f.driverBatta || 0);

export const bookingSubTotal = (f) =>
  Number(f.amount || 0) +
  Number(f.extraKmCharges || 0) +
  Number(f.extraHourCharges || 0) +
  Number(f.driverBatta || 0) +
  Number(f.tollCharges || 0) +
  Number(f.parkingCharges || 0) +
  Number(f.borderTax || 0);

export const bookingCGST = (f) => bookingSubTotal(f) * 0.09;

export const bookingSGST = (f) => bookingSubTotal(f) * 0.09;

export const bookingGrandTotal = (f) =>
  bookingSubTotal(f) + bookingCGST(f) + bookingSGST(f);

export const bookingBalance = (f) =>
  bookingGrandTotal(f) -
  Number(f.discount || 0) -
  Number(f.advance || 0) -
  Number(f.paid || 0);

export const showDate = (v) => (v ? fmtDate(new Date(`${v}T00:00:00`)) : "");
export const travelPeriod = (f) => {
  const at = (d, t) => [showDate(d), fmtTime(t)].filter(Boolean).join(" ");
  return [at(f.date, f.startTime), at(f.endDate, f.endTime)].filter(Boolean).join(" to ");
};
export const travelDays = (f) => {
  if (!f.date || !f.endDate || f.endDate < f.date) return "";
  const n = Math.round((Date.parse(f.endDate) - Date.parse(f.date)) / 86400000) + 1;
  return `${n} ${n > 1 ? "Days" : "Day"}`;
};

/* amount in words (Indian numbering) */
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const words = (n) => {
  if (n < 20) return ONES[n];
  if (n < 100) return `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim();
  for (const [v, name] of [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"], [100, "Hundred"]] as [number, string][])
    if (n >= v) return `${words(Math.floor(n / v))} ${name} ${words(n % v)}`.trim();
  return "";
};
export const inWords = (v) => {
  const paise = Math.round(Number(v || 0) * 100);
  const r = Math.floor(paise / 100), p = paise % 100;
  return `${words(r) || "Zero"} Rupees${p ? ` and ${words(p)} Paise` : ""} Only`;
};
