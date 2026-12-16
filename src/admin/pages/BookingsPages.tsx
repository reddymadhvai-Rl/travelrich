import {
  Car, UserRound, CalendarCheck, Receipt, CreditCard, MapPin, Users, Armchair, Activity, Route, CalendarDays,
  IndianRupee, Phone, IdCard, Paperclip, Lock, Fingerprint, Mail, ShieldCheck, FileText, Wallet, Gauge, Clock, Tag, Navigation, UserCheck, UserX, CircleCheck, Hourglass, Wifi, WifiOff,
} from "lucide-react";
import DataPage from "../../components/DataPage";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { History, Building2, Mail as MailIcon } from "lucide-react";
import { useVehicles } from "../../redux/stores/vehicleStore";
import { useBranches, useStore, driverStore } from "../../redux/stores/masterStore";
import { useExpenseHeads, useExpenseCategories, useExpenseSubCategories } from "../../redux/stores/masterHooks";
import { roleStore } from "../../redux/stores/teamStore";
import { addDays, isoDay, fmtDate } from "../../utils/helpers";
import { vUnique, vVehicleNo, vInt, vParty, vPlace, vAmount, vMaxLen, vDateOrder, vFile, vPerson, vMobileReq, vEmail, vPassword, vText } from "../../common/validation";
import rcptFuel6 from "../../assets/images/receipts/fuel-6.png";
import rcptToll7 from "../../assets/images/receipts/toll-7.pdf";
import rcptPark8 from "../../assets/images/receipts/parking-8.png";
import rcptMaint9 from "../../assets/images/receipts/maintenance-9.pdf";
import rcptFuel10 from "../../assets/images/receipts/fuel-10.png";
import rcptFuel1 from "../../assets/images/receipts/fuel-1.png";
import rcptToll2 from "../../assets/images/receipts/toll-2.pdf";
import rcptMaint3 from "../../assets/images/receipts/maintenance-3.png";
import rcptFuel4 from "../../assets/images/receipts/fuel-4.pdf";
import rcptAllow5 from "../../assets/images/receipts/allowance-5.png";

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

const drivers = [
  { id: 1, aadhaar: "4821 7305 1196", name: "Ramesh Kumar", phone: "98480 11122", license: "TS0920190012345", expiry: fmtDate(addDays(210)), status: "On Duty", notes: "8 years experience, outstation trips" },
  { id: 2, aadhaar: "5932 1048 7731", name: "Suresh Reddy", phone: "99890 22334", license: "TS0820180054321", expiry: fmtDate(addDays(45)), status: "On Duty", notes: "Licence renewal due soon" },
  { id: 3, aadhaar: "3076 8812 4459", name: "Mahesh Goud", phone: "90000 33445", license: "AP2820170098765", expiry: fmtDate(addDays(400)), status: "On Duty", notes: "Heavy vehicle (bus) licence" },
  { id: 4, aadhaar: "6410 2297 8803", name: "Anil Yadav", phone: "98660 44556", license: "TS1020200011223", expiry: fmtDate(addDays(12)), status: "Off Duty", notes: "Licence expires in 12 days" },
  { id: 5, aadhaar: "7154 9031 2264", name: "Venkat Rao", phone: "97010 55667", license: "TS0720160077889", expiry: fmtDate(addDays(300)), status: "On Duty", notes: "Family & tourist trips" },
  { id: 6, aadhaar: "2289 5546 1073", name: "Kiran Kumar", phone: "96030 66778", license: "TS0920210033445", expiry: fmtDate(addDays(520)), status: "Off Duty", notes: "Mini bus specialist" },
  { id: 7, aadhaar: "8803 1472 6615", name: "Prasad N", phone: "94400 77889", license: "AP0920190066778", expiry: fmtDate(addDays(260)), status: "On Duty", notes: "Highway driver" },
  { id: 8, aadhaar: "9167 3350 4928", name: "Naresh B", phone: "93900 88990", license: "TS1220180044556", expiry: fmtDate(addDays(330)), status: "On Duty", notes: "Corporate & airport pickups" },
];

const bk = (id, customer, from, to, vehicle, driver, d, travelTime, amount, advance, paid, discount, status, notes) => ({
  id, customer, from, to, route: `${from} → ${to}`, vehicle, driver, date: fmtDate(addDays(d)), travelTime,
  amount, advance, paid, discount, balance: amount - discount - advance - paid, status, notes,
});

const bookings = [
  bk("BK-1021", "Sri Lakshmi Travels", "Hyderabad", "Tirupati", "TS 09 UA 1234", "Ramesh Kumar", 0, "9 hrs", 18500, 5000, 13500, 0, "Ongoing", "2 days, night halt at Tirupati"),
  bk("BK-1022", "Rao Family", "Hyderabad", "Srisailam", "TS 07 UD 9012", "Venkat Rao", 1, "5 hrs", 9800, 2000, 3000, 300, "Confirmed", "Family of 6, early morning pickup"),
  bk("BK-1023", "TechNova Pvt Ltd", "Hyderabad", "Airport (Shamshabad)", "TS 12 UG 6070", "Naresh B", 2, "1 hr", 4200, 0, 0, 0, "Confirmed", "Corporate invoice required"),
  bk("BK-1024", "Green Valley School", "Hyderabad", "Ramoji Film City", "AP 28 TC 7788", "Mahesh Goud", -1, "1 hr 30 min", 32000, 10000, 22000, 0, "Completed", "School picnic, 40 students"),
  bk("BK-1025", "Mr. Prakash", "Hyderabad", "Vijayawada", "AP 09 TF 2210", "Prasad N", 0, "6 hrs", 14500, 3000, 4000, 500, "Ongoing", "One-way drop"),
  bk("BK-1026", "Anitha Weddings", "Hyderabad", "Local Wedding Package", "TS 08 UB 4521", "Suresh Reddy", 0, "10 hrs", 21000, 6000, 15000, 0, "Ongoing", "Decorated vehicle, 10 hours"),
];

const expenses = [
  { id: 1, date: fmtDate(addDays(-0)), vehicle: "TS 09 UA 1234", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 4200, note: "Diesel – 45 L", remarks: "", paidBy: isoDay(-1), spentBy: isoDay(-0), receipt: [{ name: "fuel-1.png", url: rcptFuel1 }] },
  { id: 2, date: fmtDate(addDays(-1)), vehicle: "AP 28 TC 7788", expenseCategory: "Vehicle expenses", expenseSubCategory: "Toll", category: "Toll", amount: 1350, note: "Hyd–Vijayawada", remarks: "", paidBy: isoDay(-2), spentBy: isoDay(-1), receipt: [{ name: "toll-2.pdf", url: rcptToll2 }] },
  { id: 3, date: fmtDate(addDays(-2)), vehicle: "TS 08 UB 4521", expenseCategory: "Vehicle expenses", expenseSubCategory: "Maintenance", category: "Maintenance", amount: 6800, note: "Brake pads", remarks: "", paidBy: isoDay(-3), spentBy: isoDay(-2), receipt: [{ name: "maintenance-3.png", url: rcptMaint3 }] },
  { id: 4, date: fmtDate(addDays(-3)), vehicle: "TS 10 UC 3344", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 2900, note: "Petrol – 28 L", remarks: "", paidBy: isoDay(-4), spentBy: isoDay(-3), receipt: [{ name: "fuel-4.pdf", url: rcptFuel4 }] },
  { id: 5, date: fmtDate(addDays(-4)), vehicle: "TS 06 UH 1100", expenseCategory: "Staff expenses", expenseSubCategory: "Allowance", category: "Driver Allowance", amount: 1500, note: "Night halt", remarks: "", paidBy: isoDay(-5), spentBy: isoDay(-4), receipt: [{ name: "allowance-5.png", url: rcptAllow5 }] },
  { id: 6, date: fmtDate(addDays(-5)), vehicle: "AP 09 TF 2210", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 5600, note: "Diesel – 60 L", remarks: "", paidBy: isoDay(-6), spentBy: isoDay(-5), receipt: [{ name: "fuel-6.png", url: rcptFuel6 }] },
  { id: 7, date: fmtDate(addDays(-6)), vehicle: "TS 09 UA 1234", expenseCategory: "Vehicle expenses", expenseSubCategory: "Toll", category: "Toll", amount: 450, note: "ORR toll", remarks: "", paidBy: isoDay(-7), spentBy: isoDay(-6), receipt: [{ name: "toll-7.pdf", url: rcptToll7 }] },
  { id: 8, date: fmtDate(addDays(-7)), vehicle: "AP 28 TC 7788", expenseCategory: "Vehicle expenses", expenseSubCategory: "Parking", category: "Parking", amount: 600, note: "Airport parking", remarks: "", paidBy: isoDay(-8), spentBy: isoDay(-7), receipt: [{ name: "parking-8.png", url: rcptPark8 }] },
  { id: 9, date: fmtDate(addDays(-8)), vehicle: "TS 10 UC 3344", expenseCategory: "Vehicle expenses", expenseSubCategory: "Maintenance", category: "Maintenance", amount: 3200, note: "Oil change", remarks: "", paidBy: isoDay(-9), spentBy: isoDay(-8), receipt: [{ name: "maintenance-9.pdf", url: rcptMaint9 }] },
  { id: 10, date: fmtDate(addDays(-9)), vehicle: "TS 08 UB 4521", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 3550, note: "Diesel – 38 L", remarks: "", paidBy: isoDay(-10), spentBy: isoDay(-9), receipt: [{ name: "fuel-10.png", url: rcptFuel10 }] },
];

const payments = [
  { id: "PAY-501", booking: "BK-1021", customer: "Sri Lakshmi Travels", amount: 18500, mode: "UPI", status: "Paid" },
  { id: "PAY-502", booking: "BK-1022", customer: "Rao Family", amount: 5000, mode: "Cash", status: "Partial" },
  { id: "PAY-503", booking: "BK-1023", customer: "TechNova Pvt Ltd", amount: 4200, mode: "Bank Transfer", status: "Pending" },
  { id: "PAY-504", booking: "BK-1024", customer: "Green Valley School", amount: 32000, mode: "Cheque", status: "Paid" },
  { id: "PAY-505", booking: "BK-1025", customer: "Mr. Prakash", amount: 7000, mode: "UPI", status: "Partial" },
  { id: "PAY-506", booking: "BK-1026", customer: "Anitha Weddings", amount: 21000, mode: "Card", status: "Paid" },
];

const users = [
  { id: 1, name: "Admin", email: "admin@travel.com", password: "Admin@123", phone: "98480 00001", role: "Super Admin", status: "Active" },
  { id: 2, name: "Madhavi", email: "madhavi@travel.com", password: "Madhavi@123", phone: "98480 00002", role: "Manager", status: "Active" },
  { id: 3, name: "Rajesh", email: "rajesh@travel.com", password: "Rajesh@123", phone: "99120 77001", role: "Dispatcher", status: "Active" },
  { id: 4, name: "Sunitha", email: "sunitha@travel.com", password: "Sunitha@123", phone: "98480 00004", role: "Accountant", status: "Inactive" },
];

const companies = [
  { id: 1, name: "Travel Rich Pvt Ltd", gst: "36AABCT1234F1Z5", contact: "Madhavi", phone: "98480 00002", email: "info@travelrich.com", city: "Hyderabad", address: "Plot 12, Madhapur, Hyderabad 500081", service: "Vehicle Transportation", vehicles: ["TS 09 UA 1234", "TS 07 UD 9012"], agreementNo: "AGR-2026-001", agreementStart: fmtDate(addDays(-120)), agreementEnd: fmtDate(addDays(245)), agreementCopy: [], status: "Active" },
  { id: 2, name: "Sri Lakshmi Travels", gst: "36AAFCS5678K1Z2", contact: "Lakshmi Narayana", phone: "99890 12345", email: "accounts@srilakshmitravels.in", city: "Hyderabad", address: "Ameerpet, Hyderabad 500016", service: "Tour & Travel", vehicles: ["TS 08 UB 4521"], agreementNo: "AGR-2026-002", agreementStart: fmtDate(addDays(-60)), agreementEnd: fmtDate(addDays(305)), agreementCopy: [], status: "Active" },
  { id: 3, name: "TechNova Pvt Ltd", gst: "36AAHCT9087M1Z8", contact: "Kiran Rao", phone: "90000 55512", email: "admin@technova.in", city: "Hyderabad", address: "HITEC City, Hyderabad 500081", service: "Employee Transportation", vehicles: ["TS 12 UG 6070", "AP 09 TF 2210"], agreementNo: "AGR-2026-003", agreementStart: fmtDate(addDays(-30)), agreementEnd: fmtDate(addDays(335)), agreementCopy: [], status: "Active" },
  { id: 4, name: "Green Valley School", gst: "", contact: "Principal Office", phone: "98660 77123", email: "office@greenvalley.edu", city: "Secunderabad", address: "Trimulgherry, Secunderabad 500015", service: "School / College Transportation", vehicles: ["AP 28 TC 7788"], agreementNo: "AGR-2025-014", agreementStart: fmtDate(addDays(-400)), agreementEnd: fmtDate(addDays(-35)), agreementCopy: [], status: "Inactive" },
];



const SERVICE_TYPES = ["Vehicle Transportation", "Employee Transportation", "School / College Transportation", "Tour & Travel"];
const VEHICLE_TYPES = ["Swift Dzire", "Ertiga", "Innova", "Innova Crysta", "Tempo Traveller", "Mini Bus", "Volvo Bus"];
/* driver dropdown: names of the active drivers */
function useDriverNames() {
  const list = useStore(driverStore);
  return useMemo(() => list.filter((d) => d.status !== "Inactive").map((d) => d.name).filter(Boolean), [list]);
}
const vehicleNos = vehicles.map((v) => v.number);

/* ---- form rules (DataPage already checks required fields; these add format / range rules) ---- */
const validateVehicle = (f, editId, all) => ({
  number: vVehicleNo(f.number) || vUnique(String(f.number).replace(/[\s-]/g, ""), all.filter((x) => x.id !== editId).map((x) => String(x.number).replace(/[\s-]/g, "")), "Vehicle number"),
  seats: vInt(f.seats, "Seats", { required: true, min: 1, max: 60 }),
});
const validateBooking = (f) => {
  const amount = Number(f.amount || 0);
  const used = Number(f.discount || 0) + Number(f.advance || 0) + Number(f.paid || 0);
  return {
    customer: vParty(f.customer, "Customer name"),
    from: vPlace(f.from, "From location"),
    to: vPlace(f.to, "To location") || (String(f.from).trim().toLowerCase() === String(f.to).trim().toLowerCase() && f.to ? "To location must be different from From location" : ""),
    amount: vAmount(f.amount, "Amount", { required: true, positive: true }),
    discount: vAmount(f.discount, "Discount") || (Number(f.discount || 0) > amount ? "Discount cannot exceed the amount" : ""),
    advance: vAmount(f.advance, "Advance"),
    paid: vAmount(f.paid, "Paid amount") || (!vAmount(f.amount, "Amount") && used > amount ? "Discount + advance + paid cannot exceed the amount" : ""),
    travelTime: vMaxLen(f.travelTime, 30, "Travel time"),
  };
};
const validateExpense = (f) => ({
  amount: vAmount(f.amount, "Amount", { required: true, positive: true }),
  spentBy: vDateOrder(f.paidBy, f.spentBy, "To date", "from date"),
  receipt: vFile(f.receipt, "Receipt", { max: 5, exts: ["pdf", "jpg", "jpeg", "png"] }),
  note: vMaxLen(f.note, 200, "Narration"),
  remarks: vMaxLen(f.remarks, 200, "Remarks"),
});
const validatePayment = (f) => ({
  customer: vParty(f.customer, "Customer name"),
  amount: vAmount(f.amount, "Amount", { required: true, positive: true }),
});
const validateUser = (f, editId, all) => ({
  name: vPerson(f.name, "User name"),
  email: vEmail(f.email) || vUnique(f.email, all.filter((x) => x.id !== editId).map((x) => x.email), "Email"),
  phone: vMobileReq(f.phone, "Phone number") || vUnique(String(f.phone).replace(/[\s-]/g, ""), all.filter((x) => x.id !== editId).map((x) => String(x.phone).replace(/[\s-]/g, "")), "Phone number"),
  password: vPassword(f.password),
});

export const VehiclesPage = () => {
  const driverNames = useDriverNames();
  return (
  <DataPage
    title="Vehicles" singular="Vehicle" idPrefix="VH" initial={vehicles} validate={validateVehicle}
    subtitle="Click a vehicle to edit its details"
    tabs={[
      { label: "All Vehicles", icon: Car },
      { label: "Online", icon: Wifi, test: (r) => r.status === "Online" },
      { label: "Offline", icon: WifiOff, test: (r) => r.status === "Offline" },
    ]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "number", label: "Vehicle No", icon: Car, primary: true },
      { key: "type", label: "Type", icon: Tag },
      { key: "seats", label: "Seats", icon: Armchair },
      { key: "driver", label: "Driver", icon: UserRound },
      { key: "status", label: "Status", icon: Activity, badge: true },
      { key: "trip", label: "Trip", icon: Route, badge: true },
      { key: "notes", label: "Description", icon: FileText, rich: true },
    ]}
    fields={[
      { key: "number", label: "Vehicle Number", required: true, placeholder: "TS 09 UA 1234" },
      { key: "type", label: "Vehicle Type", type: "select", options: VEHICLE_TYPES, required: true, half: true },
      { key: "seats", label: "Seats", type: "number", required: true, half: true },
      { key: "driver", label: "Driver", type: "select", options: driverNames, half: true },
      { key: "status", label: "Status", type: "select", options: ["Online", "Offline"], default: "Offline", half: true },
      { key: "trip", label: "Trip", type: "select", options: ["No Booking", "Booked", "On Trip"], default: "No Booking" },
      { key: "notes", label: "Description", type: "rich", maxLength: 50 },
    ]}
  />
  );
};

const bookingBalance = (f) => Number(f.amount || 0) - Number(f.discount || 0) - Number(f.advance || 0) - Number(f.paid || 0);

export const BookingsPage = () => {
  const driverNames = useDriverNames();
  return (
  <DataPage
    title="Bookings" singular="Booking" idPrefix="BK" initial={bookings} validate={validateBooking}
    subtitle="Click a booking to edit it"
    transform={(d) => ({ route: `${d.from} → ${d.to}`, balance: bookingBalance(d) })}
    tabs={[
      { label: "All Bookings", icon: CalendarCheck },
      { label: "Ongoing", icon: Hourglass, test: (r) => r.status === "Ongoing" },
      { label: "Completed", icon: CircleCheck, test: (r) => r.status === "Completed" },
      { label: "Driver Not Came", icon: UserX, test: (r) => r.status === "Driver Not Came" },
    ]}
    columns={[
      { key: "id", label: "Booking ID", id: true },
      { key: "customer", label: "Customer", icon: UserRound, primary: true },
      { key: "route", label: "Route", icon: Route },
      { key: "vehicle", label: "Vehicle", icon: Car },
      { key: "driver", label: "Driver", icon: UserRound },
      { key: "date", label: "Date", icon: CalendarDays },
      { key: "travelTime", label: "Travel Time", icon: Clock },
      { key: "amount", label: "Amount", icon: IndianRupee, money: true },
      { key: "advance", label: "Advance", icon: IndianRupee, money: true },
      { key: "paid", label: "Paid", icon: IndianRupee, money: true },
      { key: "discount", label: "Discount", icon: IndianRupee, money: true },
      { key: "balance", label: "Balance", icon: IndianRupee, money: true },
      { key: "status", label: "Status", icon: Activity, badge: true },
      { key: "notes", label: "Description", icon: FileText, rich: true },
    ]}
    fields={[
      { key: "customer", label: "Customer Name", required: true },
      { key: "from", label: "From Location", required: true, placeholder: "e.g. Hyderabad", half: true },
      { key: "to", label: "To Location", required: true, placeholder: "e.g. Tirupati", half: true },
      { key: "vehicle", label: "Vehicle", type: "select", options: vehicleNos, half: true },
      { key: "driver", label: "Driver", type: "select", options: driverNames, half: true },
      { key: "date", label: "Travel Date", type: "date", required: true, half: true },
      { key: "travelTime", label: "Travel Time", placeholder: "e.g. 8 hrs 30 min", half: true },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, half: true },
      { key: "discount", label: "Discount (₹)", type: "number", default: 0, half: true },
      { key: "advance", label: "Advance (₹)", type: "number", default: 0, half: true },
      { key: "paid", label: "Paid (₹)", type: "number", default: 0, half: true },
      { key: "balance", label: "Balance (₹)", type: "number", compute: bookingBalance, half: true },
      { key: "status", label: "Status", type: "select", options: ["Confirmed", "Ongoing", "Completed", "Driver Not Came", "Cancelled"], default: "Confirmed", half: true },
      { key: "notes", label: "Description", type: "rich", maxLength: 50 },
    ]}
  />
  );
};

export const ExpensesPage = () => {
  const headNames = useExpenseHeads(); /* Expenses > Expense Head (API) */
  const categoryNames = useExpenseCategories(); /* Expenses > Expense Category (API) */
  const subCategoryNames = useExpenseSubCategories(); /* Expenses > Expense Sub Category (API) */
  return (
  <DataPage
    title="Expenses" singular="Expense" idPrefix="EX" initial={expenses} validate={validateExpense}
    subtitle="Click an expense to edit it"
    listKeys={["id", "date", "expenseCategory", "expenseSubCategory", "category", "vehicle", "amount", "paidBy", "spentBy", "receipt"]}
    tabs={[{ label: "All Expenses", icon: Receipt }]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "date", label: "Date", icon: CalendarDays },
      { key: "expenseCategory", label: "Expense Category", icon: Tag },
      { key: "expenseSubCategory", label: "Expense Sub Category", icon: Tag },
      { key: "category", label: "Expense Head", icon: Tag, primary: true },
      { key: "vehicle", label: "Vehicle", icon: Car },
      { key: "amount", label: "Amount", icon: IndianRupee, money: true },
      { key: "paidBy", label: "From Date", icon: CalendarDays, date: true },
      { key: "spentBy", label: "To Date", icon: CalendarDays, date: true },
      { key: "note", label: "Narration", icon: FileText },
      { key: "remarks", label: "Remarks", icon: FileText },
      { key: "receipt", label: "Receipt", icon: Receipt, files: true },
    ]}
    fields={[
      { key: "expenseCategory", label: "Expense Category", type: "select", options: categoryNames, required: true, half: true },
      { key: "expenseSubCategory", label: "Expense Sub Category", type: "select", options: subCategoryNames, required: true, half: true },
      { key: "category", label: "Expense Head", type: "select", options: headNames, required: true, half: true },
      { key: "vehicle", label: "Vehicle (optional)", type: "select", options: vehicleNos, placeholder: "No vehicle", half: true },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, half: true },
         { key: "receipt", label: "Receipt", type: "file" ,half: true },
      { key: "paidBy", label: "From date", type: "date", half: true },
      { key: "spentBy", label: "To date ", type: "date", half: true },
      { key: "note", label: "Narration", type: "textarea", placeholder: "Enter narration" },
      { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Enter remarks (optional)" },
    ]}
  />
  );
};

function HistoryBtn() {
  const nav = useNavigate();
  return <button className="zbtn ghost" onClick={() => nav("/payments/history")}><History size={15} /> Payment History</button>;
}

export const PaymentsPage = () => (
  <DataPage
    headActions={<HistoryBtn />}
    title="Payments" singular="Payment" idPrefix="PAY" initial={payments} validate={validatePayment}
    subtitle="Click a payment to edit it"
    tabs={[
      { label: "All Payments", icon: CreditCard },
      { label: "Paid", icon: CircleCheck, test: (r) => r.status === "Paid" },
      { label: "Pending / Partial", icon: Hourglass, test: (r) => r.status !== "Paid" },
    ]}
    columns={[
      { key: "id", label: "Payment ID", id: true },
      { key: "customer", label: "Customer", icon: UserRound, primary: true },
      { key: "booking", label: "Booking", icon: CalendarCheck },
      { key: "amount", label: "Amount", icon: IndianRupee, money: true },
      { key: "mode", label: "Mode", icon: Wallet },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[
      { key: "booking", label: "Booking", type: "select", options: bookings.map((b) => b.id), required: true, half: true,
        autofill: (id) => { const b = bookings.find((x) => x.id === id); return b ? { customer: b.customer, amount: b.amount } : {}; } },
      { key: "customer", label: "Customer Name", required: true, half: true },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, half: true },
      { key: "mode", label: "Payment Mode", type: "select", options: ["UPI", "Cash", "Bank Transfer", "Cheque", "Card"], required: true, half: true },
      { key: "status", label: "Status", type: "select", options: ["Paid", "Partial", "Pending"], default: "Pending" },
    ]}
  />
);

export const UsersPage = () => {
  const roleNames = useStore(roleStore).filter((r) => r.status !== "Inactive").map((r) => r.name);
  return (
  <DataPage
    title="Users" singular="User" idPrefix="US" initial={users} validate={validateUser}
    subtitle="Click a user to edit their details"
    tabs={[
      { label: "All Users", icon: Users },
      { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
      { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
    ]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "name", label: "Name", icon: UserRound, primary: true },
      { key: "email", label: "Email", icon: Mail },
      { key: "phone", label: "Phone", icon: Phone },
      { key: "role", label: "Role", icon: ShieldCheck },
      { key: "password", label: "Password", icon: Lock, masked: true },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[
      { key: "name", label: "User Name", required: true, half: true },
      { key: "email", label: "Email", type: "email", required: true, half: true },
      { key: "phone", label: "Phone Number", type: "tel", required: true, half: true },
      { key: "role", label: "Role", type: "select", options: roleNames, required: true, half: true },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      { key: "password", label: "Password", type: "password", required: true, placeholder: "Minimum 6 characters", half: true },
    ]}
  />
  );
};
