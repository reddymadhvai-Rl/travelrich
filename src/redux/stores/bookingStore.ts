import { fmtTime, fmtDate } from "../../utils/helpers";

/* shown while creating; a saved booking prints the terms returned by the API */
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

/* extra km / extra hour charges are RATES (see terms), so they are not added to the totals - same as the API */
export const packageTotal = (f) => Number(f.amount || 0) + Number(f.driverBatta || 0);

export const bookingSubTotal = (f) =>
  packageTotal(f) + Number(f.tollCharges || 0) + Number(f.parkingCharges || 0) + Number(f.borderTax || 0);

export const bookingCGST = (f) => bookingSubTotal(f) * 0.09;

export const bookingSGST = (f) => bookingSubTotal(f) * 0.09;

export const bookingGrandTotal = (f) =>
  bookingSubTotal(f) + bookingCGST(f) + bookingSGST(f);

/* balance to be paid = grand total - discount - advance */
export const bookingBalance = (f) =>
  Math.round((bookingGrandTotal(f) - Number(f.discount || 0) - Number(f.advance || 0)) * 100) / 100;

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
