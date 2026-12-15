import { useMemo } from "react";
import { BellRing, Car, Tag, FileText, CalendarDays, Clock, Activity, TriangleAlert, Hourglass, CalendarClock } from "lucide-react";
import DataPage from "../../components/DataPage";
import { useVehicles } from "../../redux/stores/vehicleStore";
import { buildVehicleAlerts } from "../../redux/stores/vehicleStore";

/* Sidebar → Important Vehicle Alerts: documents & services that are expired or due within 30 days */
export default function VehicleAlertsPage() {
  const vehicles = useVehicles();
  const rows = useMemo(() => buildVehicleAlerts(vehicles), [vehicles]);
  return (
    <DataPage
      key={rows.length} title="Important Vehicle Alerts" singular="Alert" idPrefix="AL" initial={rows} readOnly
      subtitle="Documents & services that are expired or due within 30 days"
      tabs={[
        { label: "All Alerts", icon: BellRing },
        { label: "Expired", icon: TriangleAlert, test: (r) => r.daysLeft < 0 },
        { label: "Due in 7 days", icon: Hourglass, test: (r) => r.daysLeft >= 0 && r.daysLeft <= 7 },
        { label: "Due in 30 days", icon: CalendarClock, test: (r) => r.daysLeft > 7 },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "vehicle", label: "Vehicle No", icon: Car, primary: true },
        { key: "vehicleType", label: "Type", icon: Tag },
        { key: "alert", label: "Alert", icon: FileText },
        { key: "expiry", label: "Due / Expiry Date", icon: CalendarDays, date: true },
        { key: "detail", label: "Days", icon: Clock },
        { key: "severity", label: "Severity", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "vehicle", label: "Vehicle No" },
        { key: "alert", label: "Alert", type: "select", options: ["Insurance", "Fitness", "Permit", "Pollution (PUC)", "Road Tax", "RC", "National Permit", "State Permit", "Service Due"] },
        { key: "severity", label: "Severity", type: "select", options: ["Expired", "Critical", "Due Soon"] },
      ]}
    />
  );
}
