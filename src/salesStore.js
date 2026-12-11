import { createStore } from "./masterStore.js";
import { isoDay, num } from "./fleetStore.js";

/* =====================================================================
   Quotations
   ===================================================================== */
export const SERVICE_TYPES = ["Vehicle Transportation", "Employee Transportation", "School / College Transportation", "Tour & Travel"];
export const QUOTE_VEHICLES = ["Swift Dzire", "Ertiga", "Innova", "Innova Crysta", "Tempo Traveller", "Mini Bus", "Volvo Bus"];
export const QUOTE_STATUS = ["Draft", "Sent", "Accepted", "Rejected", "Expired"];
export const GST_RATES = [0, 5, 12, 18];

/* amount + GST% – discount */
export const withTax = (amount, gstPct, discount = 0) =>
  Math.round((num(amount) - num(discount)) * (1 + num(gstPct) / 100));

const q = (id, o) => ({
  id, quoteNo: `QT-${String(1000 + id)}`, customer: "", contact: "", email: "", date: isoDay(0), validTill: isoDay(15),
  service: "", vehicleType: "", route: "", amount: 0, gstPct: 5, discount: 0, total: 0, status: "Draft", notes: "", ...o,
});
const qRow = (id, o) => { const r = q(id, o); r.total = withTax(r.amount, r.gstPct, r.discount); return r; };
export const quotationStore = createStore([
  qRow(1, { customer: "TechNova Pvt Ltd", contact: "98480 11122", email: "accounts@technova.in", date: isoDay(-9), validTill: isoDay(6), service: "Employee Transportation", vehicleType: "Tempo Traveller", route: "Gachibowli → Hitech City (monthly)", amount: 85000, gstPct: 5, discount: 2000, status: "Sent" }),
  qRow(2, { customer: "Sri Chaitanya School", contact: "99890 22334", email: "admin@srichaitanya.edu", date: isoDay(-20), validTill: isoDay(-5), service: "School / College Transportation", vehicleType: "Mini Bus", route: "Kukatpally → Campus (daily)", amount: 120000, gstPct: 5, discount: 0, status: "Expired" }),
  qRow(3, { customer: "Anand Tours", contact: "90000 33445", email: "anand@anandtours.com", date: isoDay(-3), validTill: isoDay(12), service: "Tour & Travel", vehicleType: "Innova Crysta", route: "Hyderabad → Tirupati (3 days)", amount: 24500, gstPct: 5, discount: 500, status: "Accepted" }),
  qRow(4, { customer: "Mehta Logistics", contact: "97010 55667", email: "ops@mehtalogistics.in", date: isoDay(-1), validTill: isoDay(14), service: "Vehicle Transportation", vehicleType: "Ertiga", route: "Hyderabad → Bengaluru", amount: 18000, gstPct: 18, discount: 0, status: "Draft" }),
]);

/* =====================================================================
   Invoices
   ===================================================================== */
export const INVOICE_STATUS = ["Unpaid", "Partial", "Paid", "Overdue", "Cancelled"];
export const INVOICE_PAY_MODES = ["Cash", "UPI", "Cheque", "Bank Transfer", "Card"];

const inv = (id, o) => ({
  id, invoiceNo: `INV-${String(2000 + id)}`, customer: "", gstin: "", bookingRef: "", date: isoDay(0), dueDate: isoDay(15),
  amount: 0, gstPct: 5, discount: 0, total: 0, paid: 0, balance: 0, payMode: "", status: "Unpaid", notes: "", ...o,
});
const invRow = (id, o) => { const r = inv(id, o); r.total = withTax(r.amount, r.gstPct, r.discount); r.balance = r.total - num(r.paid); return r; };
export const invoiceStore = createStore([
  invRow(1, { customer: "TechNova Pvt Ltd", gstin: "36AABCT1234F1Z5", bookingRef: "BK-1023", date: isoDay(-30), dueDate: isoDay(-15), amount: 85000, gstPct: 5, discount: 2000, paid: 50000, payMode: "Bank Transfer", status: "Overdue" }),
  invRow(2, { customer: "Anand Tours", gstin: "", bookingRef: "BK-1031", date: isoDay(-5), dueDate: isoDay(10), amount: 24500, gstPct: 5, discount: 500, paid: 25200, payMode: "UPI", status: "Paid" }),
  invRow(3, { customer: "Sri Chaitanya School", gstin: "36AAATS5678K1Z2", bookingRef: "BK-1018", date: isoDay(-2), dueDate: isoDay(13), amount: 120000, gstPct: 5, discount: 0, paid: 0, status: "Unpaid" }),
  invRow(5, { customer: "Greenfield Infra Pvt Ltd", gstin: "36AAECG4455M1Z1", bookingRef: "BK-1044", date: isoDay(-8), dueDate: isoDay(7), amount: 46000, gstPct: 5, discount: 1000, paid: 0, status: "Unpaid", notes: "Airport transfers – 12 trips" }),
  invRow(6, { customer: "Sunrise Travels", gstin: "", bookingRef: "BK-1046", date: isoDay(-45), dueDate: isoDay(-30), amount: 15500, gstPct: 5, discount: 0, paid: 0, status: "Overdue" }),
  invRow(7, { customer: "Delta Pharma Ltd", gstin: "36AABCD7788P1Z9", bookingRef: "BK-1050", date: isoDay(-1), dueDate: isoDay(14), amount: 98000, gstPct: 12, discount: 3000, paid: 98000 * 0, status: "Unpaid", notes: "Employee shuttle – November" }),
  invRow(4, { customer: "Mehta Logistics", gstin: "27AAECM9012L1Z8", bookingRef: "BK-1040", date: isoDay(-12), dueDate: isoDay(3), amount: 18000, gstPct: 18, discount: 0, paid: 10000, payMode: "Cheque", status: "Partial" }),
]);

/* =====================================================================
   Email alerts (rules) + sent log
   ===================================================================== */
export const ALERT_TYPES = [
  "Insurance Expiry", "Fitness Certificate Expiry", "Pollution (PUC) Expiry", "Road Tax Expiry", "Permit Expiry",
  "Driver Licence Expiry", "Payment Due / Overdue", "Quotation Expiry", "Challan Raised", "Vehicle Breakdown",
];
export const ALERT_FREQ = ["Once", "Daily", "Weekly"];
export const ALERT_STATUS = ["Active", "Inactive"];

export const alertRuleStore = createStore([
  { id: 1, name: "Insurance expiring soon", type: "Insurance Expiry", recipients: "fleet@travelrich.in, admin@travelrich.in", daysBefore: 15, frequency: "Daily", subject: "Insurance expiring for {{vehicle}}", message: "Insurance for {{vehicle}} expires on {{date}}. Please renew it.", status: "Active" },
  { id: 2, name: "Fitness certificate due", type: "Fitness Certificate Expiry", recipients: "fleet@travelrich.in", daysBefore: 10, frequency: "Weekly", subject: "Fitness due for {{vehicle}}", message: "Fitness certificate for {{vehicle}} expires on {{date}}.", status: "Active" },
  { id: 3, name: "Invoice overdue reminder", type: "Payment Due / Overdue", recipients: "accounts@travelrich.in", daysBefore: 3, frequency: "Daily", subject: "Payment due: {{invoice}}", message: "Invoice {{invoice}} for {{customer}} is due on {{date}}.", status: "Active" },
  { id: 4, name: "Driver licence renewal", type: "Driver Licence Expiry", recipients: "hr@travelrich.in", daysBefore: 30, frequency: "Once", subject: "Licence expiry: {{driver}}", message: "Licence of {{driver}} expires on {{date}}.", status: "Inactive" },
]);

export const alertLogStore = createStore([
  { id: 1, sentAt: isoDay(0), type: "Insurance Expiry", subject: "Insurance expiring for TS 10 UC 3344", recipients: "fleet@travelrich.in", status: "Delivered" },
  { id: 2, sentAt: isoDay(0), type: "Payment Due / Overdue", subject: "Payment due: INV-2001", recipients: "accounts@travelrich.in", status: "Delivered" },
  { id: 3, sentAt: isoDay(-1), type: "Fitness Certificate Expiry", subject: "Fitness due for TS 08 UB 4521", recipients: "fleet@travelrich.in", status: "Delivered" },
  { id: 4, sentAt: isoDay(-2), type: "Driver Licence Expiry", subject: "Licence expiry: Suresh Reddy", recipients: "hr@travelrich.in", status: "Failed" },
  { id: 5, sentAt: isoDay(-3), type: "Quotation Expiry", subject: "Quotation QT-1002 expired", recipients: "sales@travelrich.in", status: "Queued" },
]);
