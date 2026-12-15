import { useState } from "react";
import { Car, UserRound, Phone, CalendarDays, FileText, Activity, IdCard, Link2, UserCheck, History, CircleOff } from "lucide-react";
import DataPage from "../../components/DataPage";
import AssignVehicleModal from "../components/Modal/AssignVehicleModal";
import { toast } from "../../components/Toast";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { driverAssignStore } from "../../redux/stores/teamStore";

/* Vehicles → Manage Assigned Vehicles.  New / Edit use the same Assign a Vehicle popup. */
export default function AssignedVehiclesPage() {
  const [popup, setPopup] = useState<any>(null); // { edit? }
  const { state, pathname } = useLocation();
  const nav = useNavigate();
  useEffect(() => { // sidebar → Vehicles → Assign Vehicle
    if (state?.openAssign) { setPopup({}); nav(pathname, { replace: true, state: null }); }
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  const endAssignment = (r) => {
    if (r.status !== "Active") return;
    driverAssignStore.set((s) => s.map((a) => (a.id === r.id ? { ...a, status: "Ended", to: new Date().toISOString().slice(0, 10) } : a)));
    toast.success(`${r.vehicleNo} unassigned from ${r.driver}`);
  };

  return (
    <>
      <DataPage
        title="Assigned Vehicles" singular="Assignment" idPrefix="DA" store={driverAssignStore} noDuplicate noCancel
        subtitle="Vehicles assigned to drivers" onNew={() => setPopup({})} onEdit={(r) => setPopup({ edit: r })}
        rowActions={[{ label: "End assignment", icon: CircleOff, onClick: endAssignment }]}
        tabs={[
          { label: "All Assignments", icon: Link2 },
          { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
          { label: "Ended", icon: History, test: (r) => r.status === "Ended" },
        ]}
        listKeys={["id", "driver", "vehicleNo", "vehicleType", "mobile", "from", "to", "status"]}
        columns={[
          { key: "id", label: "ID", id: true },
          { key: "driver", label: "Driver", icon: UserRound, primary: true },
          { key: "empId", label: "Driver ID", icon: IdCard },
          { key: "mobile", label: "Mobile Number", icon: Phone },
          { key: "vehicleNo", label: "Vehicle No", icon: Car },
          { key: "vehicleType", label: "Vehicle Type", icon: Car },
          { key: "from", label: "Assigned From", icon: CalendarDays, date: true },
          { key: "to", label: "Assigned Till", icon: CalendarDays, date: true },
          { key: "notes", label: "Notes", icon: FileText },
          { key: "status", label: "Status", icon: Activity, badge: true },
        ]}
        fields={[
          { key: "driver", label: "Driver", type: "select", filterSelect: true },
          { key: "vehicleNo", label: "Vehicle No", type: "select", filterSelect: true },
          { key: "status", label: "Status", type: "select", options: ["Active", "Ended"] },
        ]}
      />
      {popup && <AssignVehicleModal edit={popup.edit} onClose={() => setPopup(null)} />}
    </>
  );
}
