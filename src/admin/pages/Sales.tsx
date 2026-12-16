import {
  FileText, FilePen, Send, CircleCheck, Hourglass, Ban, Hash, Building2, Phone, Mail, CalendarDays, IndianRupee,
  Route, Tag, Activity, Truck, Receipt, AlertCircle, Wallet, CreditCard, Percent,
} from "lucide-react";
import DataPage from "../../components/DataPage";
import {
  quotationStore, invoiceStore, SERVICE_TYPES, QUOTE_VEHICLES, QUOTE_STATUS, GST_RATES, INVOICE_STATUS, INVOICE_PAY_MODES, withTax,
} from "../../redux/stores/salesStore";
import { num } from "../../redux/stores/fleetStore";
import { vUnique, vParty, vMobileReq, vOptEmail, vAmount, vRef, vGstin, vMaxLen, vDateOrder } from "../../common/validation";

/* rules shared by quotations and invoices */
const salesRules = (f) => ({
  customer: vParty(f.customer, "Customer name"),
  contact: vMobileReq(f.contact, "Contact number", false),
  email: vOptEmail(f.email),
  route: vMaxLen(f.route, 100, "Route / details"),
  gstin: vGstin(f.gstin),
  bookingRef: vRef(f.bookingRef, "Booking ref"),
  amount: vAmount(f.amount, "Amount", { required: true, positive: true }),
  discount: vAmount(f.discount, "Discount") || (Number(f.discount || 0) > Number(f.amount || 0) ? "Discount cannot exceed the amount" : ""),
  notes: vMaxLen(f.notes, 500, "Notes"),
});
const validateQuotation = (f, editId, all) => ({
  ...salesRules(f),
  quoteNo: vRef(f.quoteNo, "Quotation number", { required: true, max: 20 }) || vUnique(f.quoteNo, all.filter((x) => x.id !== editId).map((x) => x.quoteNo), "Quotation number"),
  validTill: vDateOrder(f.date, f.validTill, "Valid till date", "quotation date"),
});
const validateInvoice = (f, editId, all) => ({
  ...salesRules(f),
  invoiceNo: vRef(f.invoiceNo, "Invoice number", { required: true, max: 20 }) || vUnique(f.invoiceNo, all.filter((x) => x.id !== editId).map((x) => x.invoiceNo), "Invoice number"),
  dueDate: vDateOrder(f.date, f.dueDate, "Due date", "invoice date"),
  paid: vAmount(f.paid, "Amount paid") || (Number(f.paid || 0) > total(f) ? "Amount paid cannot exceed the total amount" : ""),
});

const gstOptions = GST_RATES.map(String);
/* form values come back as strings; GST is stored as a number */
const total = (f) => withTax(f.amount, f.gstPct, f.discount);

/* ======================= Quotations ======================= */
export const QuotationsPage = () => (
  <DataPage
    title="Quotations" singular="Quotation" idPrefix="QT" store={quotationStore} noDuplicate validate={validateQuotation} newPath="/quotations/add"
    subtitle="Price quotes sent to customers – valid till date, amount and status"
    tabs={[
      { label: "All Quotations", icon: FileText },
      { label: "Draft", icon: FilePen, test: (r) => r.status === "Draft" },
      { label: "Sent", icon: Send, test: (r) => r.status === "Sent" },
      { label: "Accepted", icon: CircleCheck, test: (r) => r.status === "Accepted" },
    ]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "quoteNo", label: "Quotation No", icon: Hash, primary: true },
      { key: "customer", label: "Customer", icon: Building2 },
      { key: "date", label: "Date", icon: CalendarDays, date: true },
      { key: "validTill", label: "Valid Till", icon: CalendarDays, date: true },
      { key: "service", label: "Service", icon: Truck },
      { key: "total", label: "Total Amount", icon: IndianRupee, money: true },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[
      { key: "quoteNo", label: "Quotation Number", required: true, placeholder: "QT-1005", half: true },
      { key: "customer", label: "Customer Name", required: true, half: true },
      { key: "contact", label: "Contact Number", type: "tel", half: true },
      { key: "email", label: "Email", type: "email", half: true },
      { key: "date", label: "Quotation Date", type: "date", required: true, half: true },
      { key: "validTill", label: "Valid Till", type: "date", required: true, half: true },
      { key: "service", label: "Service Type", type: "select", options: SERVICE_TYPES, required: true, half: true },
      { key: "vehicleType", label: "Vehicle Type", type: "select", options: QUOTE_VEHICLES, half: true },
      { key: "route", label: "Route / Details", placeholder: "Hyderabad → Tirupati (3 days)" },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, half: true },
      { key: "gstPct", label: "GST %", type: "select", options: gstOptions, default: "5", half: true },
      { key: "discount", label: "Discount (₹)", type: "number", half: true },
      { key: "total", label: "Total Amount (₹)", type: "number", compute: total, half: true },
      { key: "status", label: "Status", type: "select", options: QUOTE_STATUS, default: "Draft", required: true, half: true },
      { key: "notes", label: "Terms / Notes", type: "textarea" },
    ]}
  />
);

/* ======================= Invoices ======================= */
const balance = (f) => total(f) - num(f.paid);

export const InvoicesPage = () => (
  <DataPage
    title="Invoices" singular="Invoice" idPrefix="IN" store={invoiceStore} noDuplicate validate={validateInvoice} newPath="/invoices/add" viewPath={(r) => `/invoices/${r.id}`}
    subtitle="Customer invoices – GST, amount received and balance due"
    tabs={[
      { label: "All Invoices", icon: Receipt },
      { label: "Unpaid", icon: Hourglass, test: (r) => r.status === "Unpaid" || r.status === "Partial" },
      { label: "Overdue", icon: AlertCircle, test: (r) => r.status === "Overdue" },
      { label: "Paid", icon: CircleCheck, test: (r) => r.status === "Paid" },
    ]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "invoiceNo", label: "Invoice No", icon: Hash, primary: true },
      { key: "customer", label: "Customer", icon: Building2 },
      { key: "bookingRef", label: "Booking", icon: Tag },
      { key: "date", label: "Invoice Date", icon: CalendarDays, date: true },
      { key: "dueDate", label: "Due Date", icon: CalendarDays, date: true },
      { key: "total", label: "Total", icon: IndianRupee, money: true },
      { key: "balance", label: "Balance", icon: Wallet, money: true },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[
      { key: "invoiceNo", label: "Invoice Number", required: true, placeholder: "INV-2005", half: true },
      { key: "customer", label: "Customer Name", required: true, half: true },
      { key: "gstin", label: "Customer GSTIN", placeholder: "36AABCT1234F1Z5", maxLength: 15, half: true },
      { key: "bookingRef", label: "Booking Ref", placeholder: "BK-1023", half: true },
      { key: "date", label: "Invoice Date", type: "date", required: true, half: true },
      { key: "dueDate", label: "Due Date", type: "date", required: true, half: true },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, half: true },
      { key: "gstPct", label: "GST %", type: "select", options: gstOptions, default: "5", half: true },
      { key: "discount", label: "Discount (₹)", type: "number", half: true },
      { key: "total", label: "Total Amount (₹)", type: "number", compute: total, half: true },
      { key: "paid", label: "Amount Paid (₹)", type: "number", half: true },
      { key: "balance", label: "Balance Due (₹)", type: "number", compute: balance, half: true },
      { key: "payMode", label: "Payment Mode", type: "select", options: INVOICE_PAY_MODES, half: true },
      { key: "status", label: "Status", type: "select", options: INVOICE_STATUS, default: "Unpaid", required: true, half: true },
      { key: "notes", label: "Notes", type: "textarea" },
    ]}
  />
);
