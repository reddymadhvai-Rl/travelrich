import {
  UserRound, CalendarCheck, Activity, Route, CalendarDays, IndianRupee, FileText, Clock,
  CircleCheck, Hourglass, CircleX,
} from "lucide-react";
import DataPage from "../../components/DataPage";
import BookingActiveToggle from "../components/BookingActiveToggle";

const byStatus = (name) => (r) => r.bookingStatus === name;

/* ================= BOOKINGS PAGE ================= */

export const BookingsPage = () => (
  <DataPage
    title="Bookings"
    singular="Booking"
    idPrefix="BK"
    master="bookings"
    noDuplicate
    newPath="/bookings/add"
    editPath={(r) => `/bookings/${r.id}/edit`}
    viewPath={(r) => `/bookings/${r.id}`}
    subtitle="Click a booking to edit it, or use View for the proforma invoice"
    tabs={[
      { label: "All Bookings", icon: CalendarCheck },
      { label: "Pending", icon: Hourglass, test: byStatus("Pending") },
      { label: "Confirmed", icon: CalendarCheck, test: byStatus("Confirmed") },
      { label: "Completed", icon: CircleCheck, test: byStatus("Completed") },
      { label: "Cancelled", icon: CircleX, test: byStatus("Cancelled") },
    ]}
    listKeys={["invoiceNo", "customer", "route", "date", "packageType", "grandTotal", "advance", "balance", "bookingStatus", "status"]}
    columns={[
      { key: "id", label: "Booking ID", id: true },
      { key: "invoiceNo", label: "Invoice No.", icon: FileText },
      { key: "customer", label: "Customer", icon: UserRound, primary: true },
      { key: "route", label: "Route", icon: Route },
      { key: "date", label: "Travel Date", icon: CalendarDays, date: true },
      { key: "packageType", label: "Package", icon: Clock },
      { key: "grandTotal", label: "Grand Total", icon: IndianRupee, money: true },
      { key: "advance", label: "Advance Paid", icon: IndianRupee, money: true },
      { key: "balance", label: "Balance To Be Paid", icon: IndianRupee, money: true },
      { key: "bookingStatus", label: "Booking Status", icon: Activity, badge: true },
      { key: "status", label: "Status", icon: Activity, render: (r) => <BookingActiveToggle row={r} /> },
    ]}
    /* no filter fields: only the search input is needed */
    fields={[]}
  />
);