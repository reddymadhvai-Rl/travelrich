import { Route as RouteIcon, Crosshair, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vUnique, vLatitude, vLongitude, vOneOf, firstError } from "../../common/validation";
import { routeStore } from "../../redux/stores/masterStore";

/* Master Data → Routes (static page: route name + GPS point + status). The Trips page picks its route from here. */
export default function RoutesPage() {
  const validate = (f, editId, all) => ({
    name: firstError(
      vText(f.name, "Route name", { min: 2, max: 100, re: /^[A-Za-z0-9][A-Za-z0-9 &/().,–>-]*$/, reMsg: "Route name can contain only letters, numbers, spaces and & / ( ) . , - – >" }),
      vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Route"),
    ),
    latitude: vLatitude(f.latitude),
    longitude: vLongitude(f.longitude),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Routes" singular="Route" idPrefix="RT" store={routeStore} validate={validate} noDuplicate statusFilter={["Active", "Inactive"]}
      subtitle="Routes used when planning trips"
      tabs={[{ label: "All Routes", icon: RouteIcon }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Route Name", icon: RouteIcon, primary: true },
        { key: "latitude", label: "Latitude", icon: Crosshair },
        { key: "longitude", label: "Longitude", icon: Crosshair },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Route Name", required: true, placeholder: "e.g. Hyderabad ", maxLength: 100 },
        { key: "latitude", label: "Latitude", required: true, placeholder: "e.g. 17.4399", half: true, noFilter: true, maxLength: 11 },
        { key: "longitude", label: "Longitude", required: true, placeholder: "e.g. 78.4983", half: true, noFilter: true, maxLength: 12 },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
