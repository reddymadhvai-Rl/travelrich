import { useNavigate } from "react-router-dom";
import SalesForm from "../../components/SalesForm";
import QuotationLetter from "../../components/QuotationLetter";
import InvoiceLetter from "../../components/InvoiceLetter";
import { QUOTE_VEHICLES } from "../../redux/stores/salesStore";
import { toast } from "../../components/Toast";
import { useStore } from "../../redux/stores/masterStore";
import { quotationStore, invoiceStore } from "../../redux/stores/salesStore";
import { isoDay, nextNumericId } from "../../redux/stores/fleetStore";
import { addDays, fmtDate } from "../../utils/helpers";

/* ---- sample data ---- */
const vehicles = [
  { id: 1, number: "TS 09 UA 1234", type: "Innova Crysta", seats: 7, driver: "Ramesh Kumar", status: "Online", trip: "On Trip", notes: "AC serviced, GPS fitted" },
  { id: 2, number: "TS 08 UB 4521", type: "Tempo Traveller", seats: 12, driver: "Suresh Reddy", status: "Online", trip: "On Trip", notes: "Push-back seats, music system" },
  { id: 3, number: "AP 28 TC 7788", type: "Volvo Bus", seats: 45, driver: "Mahesh Goud", status: "Online", trip: "No Booking", notes: "Sleeper coach, long routes" },
  { id: 4, number: "TS 10 UC 3344", type: "Swift Dzire", seats: 4, driver: "Anil Yadav", status: "Offline", trip: "No Booking", notes: "Insurance renewal pending" },
  { id: 5, number: "TS 07 UD 9012", type: "Ertiga", seats: 6, driver: "Venkat Rao", status: "Online", trip: "Booked", notes: "Family trips" },
  { id: 6, number: "TS 09 UE 5566", type: "Mini Bus", seats: 24, driver: "Kiran Kumar", status: "Offline", trip: "No Booking", notes: "Permit renewal due" },
  { id: 7, number: "AP 09 TF 2210", type: "Innova", seats: 7, driver: "Prasad N", status: "Online", trip: "On Trip", notes: "Highway trips" },
  { id: 8, number: "TS 12 UG 6070", type: "Tempo Traveller", seats: 12, driver: "Naresh B", status: "Online", trip: "Booked", notes: "Corporate pickups" },
  { id: 9, number: "TS 06 UH 1100", type: "Innova", seats: 7, driver: "Naresh B", status: "Offline", trip: "No Booking", notes: "Under repair – engine overheating" },
];

const companies = [
  { id: 1, name: "Travel Rich Pvt Ltd", gst: "36AABCT1234F1Z5", contact: "Madhavi", phone: "98480 00002", email: "info@travelrich.com", city: "Hyderabad", address: "Plot 12, Madhapur, Hyderabad 500081", service: "Vehicle Transportation", vehicles: ["TS 09 UA 1234", "TS 07 UD 9012"], agreementNo: "AGR-2026-001", agreementStart: fmtDate(addDays(-120)), agreementEnd: fmtDate(addDays(245)), agreementCopy: [], status: "Active" },
  { id: 2, name: "Sri Lakshmi Travels", gst: "36AAFCS5678K1Z2", contact: "Lakshmi Narayana", phone: "99890 12345", email: "accounts@srilakshmitravels.in", city: "Hyderabad", address: "Ameerpet, Hyderabad 500016", service: "Tour & Travel", vehicles: ["TS 08 UB 4521"], agreementNo: "AGR-2026-002", agreementStart: fmtDate(addDays(-60)), agreementEnd: fmtDate(addDays(305)), agreementCopy: [], status: "Active" },
  { id: 3, name: "TechNova Pvt Ltd", gst: "36AAHCT9087M1Z8", contact: "Kiran Rao", phone: "90000 55512", email: "admin@technova.in", city: "Hyderabad", address: "HITEC City, Hyderabad 500081", service: "Employee Transportation", vehicles: ["TS 12 UG 6070", "AP 09 TF 2210"], agreementNo: "AGR-2026-003", agreementStart: fmtDate(addDays(-30)), agreementEnd: fmtDate(addDays(335)), agreementCopy: [], status: "Active" },
  { id: 4, name: "Green Valley School", gst: "", contact: "Principal Office", phone: "98660 77123", email: "office@greenvalley.edu", city: "Secunderabad", address: "Trimulgherry, Secunderabad 500015", service: "School / College Transportation", vehicles: ["AP 28 TC 7788"], agreementNo: "AGR-2025-014", agreementStart: fmtDate(addDays(-400)), agreementEnd: fmtDate(addDays(-35)), agreementCopy: [], status: "Inactive" },
];



const ITEM_NAMES = [
  "Swift Dzire – per day", "Ertiga – per day", "Innova – per day", "Innova Crysta – per day", "Tempo Traveller – per day",
  "Mini Bus – per day", "Volvo Bus – per day", "Airport Transfer", "Employee Shuttle – monthly", "School Bus – monthly",
  "Driver Allowance", "Toll & Parking",
];

const useCustomers = (rows) => [...new Set([...companies.map((c) => c.name), ...rows.map((r) => r.customer)].filter(Boolean))].sort();
const nextNo = (rows, key, prefix, base) => `${prefix}-${Math.max(base, ...rows.map((r) => Number(String(r[key] || "").replace(/\D/g, "")) || 0)) + 1}`;

export function QuotationCreate() {
  const nav = useNavigate();
  const rows = useStore(quotationStore);
  const customers = useCustomers(rows);
  const onSave = async (d) => {
    const addr = [d.address, d.state, d.pincode].filter(Boolean).join(", ");
    const row = {
      id: nextNumericId(rows), quoteNo: nextNo(rows, "quoteNo", "QT", 1000), customer: d.customer, contact: "", email: "",
      date: d.date, validTill: isoDay(30), title: "", subject: d.subject, service: "Monthly Contract", vehicleType: d.rows.map((r) => r.vehicleType).join(", "),
      route: d.subject, place: d.place, address: addr, vehicleRows: d.rows, dieselPrice: d.diesel,
      amount: d.amount, gstPct: 18, discount: 0, total: d.amount, status: d.status,
      notes: d.terms.join("\n"), terms: d.terms, payTerms: [],
    };
    quotationStore.set((r) => [row, ...r]);
    toast.success(d.status === "Draft" ? "Quotation saved as draft" : "Quotation created");
    nav("/quotations");
  };
  return (
    <QuotationLetter customers={customers} vehicleTypes={QUOTE_VEHICLES} listPath="/quotations" onSave={onSave}
      nextNumber={nextNo(rows, "quoteNo", "QT", 1000)} initial={{ date: isoDay(0) }} />
  );
}

export function InvoiceCreate() {
  const nav = useNavigate();
  const rows = useStore(invoiceStore);
  const customers = useCustomers(rows);
  const onSave = async (d) => {
    const gstPct = d.sez ? 0 : Number(d.cgst) + Number(d.sgst);
    const row = {
      id: nextNumericId(rows), invoiceNo: nextNo(rows, "invoiceNo", "INV", 2000), customer: d.customer, gstin: d.gstNo, bookingRef: d.poNo, poNo: d.poNo,
      address: d.address, subject: d.subject, date: d.date, dueDate: isoDay(15),
      items: d.rows.map((r) => ({ id: r.id, date: r.date, name: [r.vehicleType, r.vehicleNo].filter(Boolean).join(" – "), vehicleType: r.vehicleType, vehicleNo: r.vehicleNo, location: r.location, qty: 1, rate: Number(r.amount) || 0, tax: gstPct })),
      amount: d.taxable, gstPct, cgst: d.cgst, sgst: d.sgst, sez: d.sez, lutArn: d.lutArn, lutDate: d.lutDate, discount: 0,
      total: d.grand, paid: 0, balance: d.grand, payMode: "", status: d.status, amountInWords: d.words, notes: d.subject, terms: [], payTerms: [],
    };
    invoiceStore.set((r) => [row, ...r]);
    toast.success(d.status === "Draft" ? "Invoice saved as draft" : "Invoice created");
    nav("/invoices");
  };
  return (
    <InvoiceLetter customers={customers} vehicleTypes={QUOTE_VEHICLES} listPath="/invoices" onSave={onSave}
      nextNumber={nextNo(rows, "invoiceNo", "INV", 2000)} initial={{ date: isoDay(0) }} />
  );
}
