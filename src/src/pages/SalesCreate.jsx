import { useNavigate } from "react-router-dom";
import SalesForm from "../components/SalesForm.jsx";
import QuotationLetter from "../components/QuotationLetter.jsx";
import { QUOTE_VEHICLES } from "../salesStore.js";
import { toast } from "../components/Toast.jsx";
import { useStore } from "../masterStore.js";
import { quotationStore, invoiceStore } from "../salesStore.js";
import { isoDay, nextNumericId } from "../fleetStore.js";
import { companies } from "../data.js";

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
    const row = {
      id: nextNumericId(rows), invoiceNo: nextNo(rows, "invoiceNo", "INV", 2000), customer: d.customer, gstin: "", bookingRef: "",
      date: d.date, dueDate: d.endDate, items: d.items, amount: d.subtotal, gstPct: Number(d.gstPct.toFixed(2)), discount: d.discount,
      total: d.total, paid: 0, balance: d.total, payMode: "", status: d.status,
      notes: [...d.terms, ...d.payTerms].join("\n"), terms: d.terms, payTerms: d.payTerms,
    };
    invoiceStore.set((r) => [row, ...r]);
    toast.success(d.status === "Draft" ? "Invoice saved as draft" : "Invoice created");
    nav("/invoices");
  };
  return (
    <SalesForm kind="invoice" customers={customers} itemNames={ITEM_NAMES} listPath="/invoices" onSave={onSave}
      nextNumber={nextNo(rows, "invoiceNo", "INV", 2000)}
      initial={{ date: isoDay(0), endDate: isoDay(30) }} />
  );
}
