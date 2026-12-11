import {
  Car, UserRound, CalendarCheck, Receipt, CreditCard, MapPin, Users, Armchair, Activity, Route, CalendarDays,
  IndianRupee, Phone, IdCard, Paperclip, Lock, Fingerprint, Mail, ShieldCheck, FileText, Wallet, Gauge, Clock, Tag, Navigation, UserCheck, UserX, CircleCheck, Hourglass, Wifi, WifiOff,
} from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchDrivers } from "../redux/driversSlice.js";
import { History, Building2, Mail as MailIcon } from "lucide-react";
import { useVehicles } from "../vehicleStore.js";
import { useBranches, useStore } from "../masterStore.js";
import { roleStore } from "../teamStore.js";
import { vehicles, drivers, bookings, expenses, expenseHeads, payments, users, companies } from "../data.js";

const SERVICE_TYPES = ["Vehicle Transportation", "Employee Transportation", "School / College Transportation", "Tour & Travel"];
const VEHICLE_TYPES = ["Swift Dzire", "Ertiga", "Innova", "Innova Crysta", "Tempo Traveller", "Mini Bus", "Volvo Bus"];
const sampleDriverNames = drivers.map((d) => d.name);
/* driver dropdown: real drivers from the Drivers API (redux); sample names only if none have loaded */
function useDriverNames() {
  const dispatch = useDispatch();
  const list = useSelector((st) => st.drivers.list);
  useEffect(() => { if (!list.length) dispatch(fetchDrivers()).unwrap().catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => {
    const names = list.filter((d) => d.status !== "Inactive").map((d) => d.name).filter(Boolean);
    return names.length ? names : sampleDriverNames;
  }, [list]);
}
const vehicleNos = vehicles.map((v) => v.number);

export const VehiclesPage = () => {
  const driverNames = useDriverNames();
  return (
  <DataPage
    title="Vehicles" singular="Vehicle" idPrefix="VH" initial={vehicles}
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
    title="Bookings" singular="Booking" idPrefix="BK" initial={bookings}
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

export const ExpensesPage = () => (
  <DataPage
    title="Expenses" singular="Expense" idPrefix="EX" initial={expenses}
    subtitle="Click an expense to edit it"
    tabs={[{ label: "All Expenses", icon: Receipt }]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "date", label: "Date", icon: CalendarDays },
      { key: "category", label: "Expense Head", icon: Tag, primary: true },
      { key: "vehicle", label: "Vehicle", icon: Car },
      { key: "amount", label: "Amount", icon: IndianRupee, money: true },
      { key: "paidBy", label: "Paid By", icon: Wallet },
      { key: "spentBy", label: "Spent By", icon: UserRound },
      { key: "note", label: "Narration", icon: FileText },
      { key: "receipt", label: "Receipt", icon: Receipt, files: true },
    ]}
    fields={[
      { key: "category", label: "Expense Head", type: "select", options: expenseHeads.map((h) => h.name), required: true, half: true },
      { key: "vehicle", label: "Vehicle (optional)", type: "select", options: vehicleNos, placeholder: "No vehicle", half: true },
      { key: "date", label: "Date", type: "date", required: true, half: true },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, half: true },
      { key: "paidBy", label: "Paid By", placeholder: "Who paid the amount", half: true },
      { key: "spentBy", label: "Spent By", placeholder: "Who spent the amount", half: true },
      { key: "note", label: "Narration" },
      { key: "receipt", label: "Receipt", type: "file" },
    ]}
  />
);

function HistoryBtn() {
  const nav = useNavigate();
  return <button className="zbtn ghost" onClick={() => nav("/payments/history")}><History size={15} /> Payment History</button>;
}

export const PaymentsPage = () => (
  <DataPage
    headActions={<HistoryBtn />}
    title="Payments" singular="Payment" idPrefix="PAY" initial={payments}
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
    title="Users" singular="User" idPrefix="US" initial={users}
    subtitle="Click a user to edit their details"
    tabs={[
      { label: "All Users", icon: Users },
      { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
      { label: "Inactive", icon: UserX, test: (r) => r.status === "Inactive" },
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
