
import {
  Car, UserRound, CalendarCheck, CreditCard, Activity, Route,
  CalendarDays, IndianRupee, FileText, Clock, UserX,
  CircleCheck, Hourglass
} from "lucide-react";
import { useMemo } from "react";
import DataPage from "../../components/DataPage";
import { useStore } from "../../redux/stores/masterStore";
import { bookingStore, packageStore, activePackages, bookingGrandTotal, bookingBalance } from "../../redux/stores/bookingStore";

export const BOOKING_STATUS = ["Confirmed", "Ongoing", "Completed", "Driver Not Came", "Cancelled"];


/* ================= BOOKINGS PAGE ================= */

export const BookingsPage = () => {
  const packages = activePackages(useStore(packageStore));
  const saved = useStore(bookingStore);
  /* derived columns, kept in step with the store */
  const rows = useMemo(() => saved.map((d) => ({ ...d, route: `${d.from} → ${d.to}`, grandTotal: bookingGrandTotal(d), balance: bookingBalance(d) })), [saved]);
  const listStore = useMemo(() => ({ get: () => rows, set: (n) => bookingStore.set(typeof n === "function" ? n(rows) : n), subscribe: bookingStore.subscribe }), [rows]);

  return (
    <DataPage
      title="Bookings"
      singular="Booking"
      idPrefix="BK"
      store={listStore}
      newPath="/bookings/add"
      editPath={(r) => `/bookings/${r.id}/edit`}
      viewPath={(r) => `/bookings/${r.id}`}
      subtitle="Click a booking to edit it, or use View for the proforma invoice"

      /* ================= TABS ================= */

      tabs={[
        { label: "All Bookings", icon: CalendarCheck },
        {
          label: "Ongoing",
          icon: Hourglass,
          test: (r) => r.status === "Ongoing",
        },
        {
          label: "Completed",
          icon: CircleCheck,
          test: (r) => r.status === "Completed",
        },
        {
          label: "Driver Not Came",
          icon: UserX,
          test: (r) => r.status === "Driver Not Came",
        },
      ]}

      /* ================= TABLE COLUMNS ================= */

      columns={[
        { key: "id", label: "Booking ID", id: true },
        {
          key: "customer",
          label: "Customer",
          icon: UserRound,
          primary: true,
        },
        { key: "route", label: "Route", icon: Route },
        { key: "vehicle", label: "Vehicle", icon: Car },
        { key: "driver", label: "Driver", icon: UserRound },
        { key: "date", label: "Travel Date", icon: CalendarDays },
        { key: "packageType", label: "Package", icon: Clock },
        {
          key: "amount",
          label: "Package Amount",
          icon: IndianRupee,
          money: true,
        },
        {
          key: "grandTotal",
          label: "Grand Total",
          icon: IndianRupee,
          money: true,
        },
        {
          key: "advance",
          label: "Advance",
          icon: IndianRupee,
          money: true,
        },
        {
          key: "paid",
          label: "Paid",
          icon: IndianRupee,
          money: true,
        },
        {
          key: "balance",
          label: "Balance",
          icon: IndianRupee,
          money: true,
        },
        { key: "status", label: "Status", icon: Activity, badge: true },
        { key: "notes", label: "Description", icon: FileText, rich: true },
      ]}

      /* used only by the list filters – the form is BookingForm.tsx */
      fields={[
        { key: "operationMode", label: "Operation Mode", type: "select", options: ["AC", "Non - AC"] },
        { key: "packageType", label: "Package Type", type: "select", options: packages },
        { key: "vehicle", label: "Vehicle Number", type: "select", filterSelect: true },
        { key: "driver", label: "Assigned Driver", type: "select", filterSelect: true },
        { key: "status", label: "Booking Status", type: "select", options: BOOKING_STATUS },
      ]}
    />
  );
};
