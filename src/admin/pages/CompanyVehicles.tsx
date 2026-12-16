import { Car, Building2, CalendarDays, Activity, Hash } from "lucide-react";
import DataPage from "../../components/DataPage";
import { assignStore } from "../../redux/stores/companyPortal";
import { companyStore } from "../../redux/stores/fleetStore";
import { useStore } from "../../redux/stores/masterStore";
import { useVehicles } from "../../redux/stores/vehicleStore";

const STATUS = ["Active", "Inactive"];

/* a vehicle can be actively assigned to only one company at a time */
const validateAssign = (f, editId, all) => ({
  vehicleNo: f.status === "Active" && f.vehicleNo && all.some((x) => x.id !== editId && x.vehicleNo === f.vehicleNo && x.status === "Active")
    ? "This vehicle is already assigned to a company" : "",
});

/* ADMIN page – assign vehicles to a company (Companies → Assign Vehicles). The company sees these in its own portal. */
export default function CompanyVehiclesPage() {
  const vehicles = useVehicles();
  const companies = useStore(companyStore).map((c) => c.name);
  const nos = vehicles.map((v) => v.regNo);
  const byNo = Object.fromEntries(vehicles.map((v) => [v.regNo, v]));
  return (
    <DataPage
      title="Company Vehicles" singular="Assignment" idPrefix="CV" store={assignStore} noDuplicate validate={validateAssign} statusFilter={STATUS}
      subtitle="Assign vehicles to a company – the company can see and track them after logging in"
      transform={(d) => ({ vehicleType: byNo[d.vehicleNo]?.type || "" })}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "company", label: "Company", icon: Building2, primary: true },
        { key: "vehicleNo", label: "Vehicle No", icon: Car },
        { key: "assignedOn", label: "Assigned On", icon: CalendarDays, date: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "company", label: "Company", type: "select", options: companies, required: true, half: true },
        { key: "vehicleNo", label: "Vehicle Number", type: "select", options: nos, required: true, half: true },
        { key: "assignedOn", label: "Assigned On", type: "date", required: true, half: true },
        { key: "status", label: "Status", type: "select", options: STATUS, default: "Active", half: true },
      ]}
    />
  );
}
