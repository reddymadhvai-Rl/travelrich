import { Factory, Car, Activity, Layers, UserCheck, UserX } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vUnique } from "../../common/validation";
import { useVehicleMakes } from "../../redux/stores/masterHooks";

/* Vehicle Model – Master Data (API: /admin/vehicleModels). Each model belongs to a Vehicle Make. */
export default function VehicleModelsPage() {
  const makeNames = useVehicleMakes(); /* Master Data > Vehicle Make */
  const validate = (f, editId, all) => ({
    vehicleMake: f.vehicleMake ? "" : "Vehicle make is required",
    name: vText(f.name, "Vehicle Model", { min: 1, max: 50, re: /^[A-Za-z0-9][A-Za-z0-9 &.()+/-]*$/, reMsg: "Vehicle model can contain only letters, numbers, spaces and & . ( ) + / -" })
      || vUnique(f.name, all.filter((x) => x.id !== editId && x.vehicleMake === f.vehicleMake).map((x) => x.name), "Vehicle Model"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Vehicle Model" singular="Vehicle Model" idPrefix="VMD" master="vehicleModels" validate={validate} noDuplicate onlyFilters={["vehicleMake", "status"]}
      subtitle="Models under each vehicle make (e.g. Maruti Suzuki > Etios) used when adding a vehicle"
      tabs={[
        { label: "All Vehicle Models", icon: Layers },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "vehicleMake", label: "Vehicle Make", icon: Factory },
        { key: "name", label: "Vehicle Model", icon: Car, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "vehicleMake", half: true, label: "Vehicle Make", type: "select", options: makeNames, required: true, placeholder: "Select vehicle make" },
        { key: "name", half: true, label: "Vehicle Model", required: true, placeholder: "e.g. Etios" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
