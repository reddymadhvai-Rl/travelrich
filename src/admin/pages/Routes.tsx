import { Route as RouteIcon, Building2, Crosshair, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vSelectReq, vLatitude, vLongitude, vOneOf } from "../../common/validation";
import { useBranches, branchStore } from "../../redux/stores/masterStore";

/* Master Data → Routes: route locations (API /admin/routeLocation) – branch, location name (picked from Google Places) and its GPS point.
   The Trips page picks its From / To location from here. */
export default function RoutesPage() {
  const branches = useBranches();
  /* a location is accepted only when it was picked from the Google suggestions (or is the unchanged saved record) */
  const isRealPlace = (f, editId, all) => {
    const name = String(f.routeLocationName || "").trim();
    if (f.pickedName && f.pickedName === name) return true;
    const saved = all.find((x) => x.id === editId);
    return !!saved && String(saved.routeLocationName).trim() === name && String(saved.latitude) === String(f.latitude) && String(saved.longitude) === String(f.longitude);
  };
  const check = (f, editId, all) => ({
    branch: vSelectReq(f.branch, "Branch") || (branches.includes(f.branch) || all.some((x) => x.id === editId && x.branch === f.branch) ? "" : "Select a branch from the list"),
    routeLocationName: vText(f.routeLocationName, "Route location name", { min: 2, max: 100, re: /^[A-Za-z0-9][A-Za-z0-9 &/().,–>-]*$/, reMsg: "Route location name can contain only letters, numbers, spaces and & / ( ) . , - – >" })
      || (all.some((x) => x.id !== editId && x.branch === f.branch && String(x.routeLocationName).trim().toLowerCase() === String(f.routeLocationName).trim().toLowerCase()) ? "This branch already has a route location with this name" : ""),
    latitude: vLatitude(f.latitude),
    longitude: vLongitude(f.longitude),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });
  const validate = (f, editId, all) => {
    const err = check(f, editId, all);
    if (isRealPlace(f, editId, all)) return err;
    return {
      ...err,
      routeLocationName: String(f.routeLocationName || "").trim() ? "Invalid location – select a place from the suggestions" : "Route location name is required",
      latitude: "Select a location to fill Latitude",
      longitude: "Select a location to fill Longitude",
    };
  };

  return (
    <DataPage
      title="Routes" singular="Route" idPrefix="RT" master="routeLocation" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Route locations used when planning trips"
      tabs={[{ label: "All Routes", icon: RouteIcon }]}
      listKeys={["id", "routeLocationName", "branch", "latitude", "longitude", "status"]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "routeLocationName", label: "Route Location", icon: RouteIcon, primary: true },
        { key: "branch", label: "Branch", icon: Building2 },
        { key: "latitude", label: "Latitude", icon: Crosshair },
        { key: "longitude", label: "Longitude", icon: Crosshair },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "branch", label: "Branch", type: "select", options: branches, required: true, placeholder: "Select branch" },
        {
          /* Google suggestions near the selected branch; picking one fills Latitude + Longitude (read only) */
          key: "routeLocationName", label: "Route Location Name", type: "place", required: true, placeholder: "Type and select a place, e.g. Raidurg Metro", maxLength: 100,
          autofill: () => ({ latitude: "", longitude: "", pickedName: "" }), /* typing again drops the old coordinates */
          placeBias: (form) => { const b = branchStore.get().find((x) => x.name === form.branch); return b ? [b.address || b.name, b.state].filter(Boolean).join(", ") : ""; },
          onPlace: (p) => ({ latitude: p.lat, longitude: p.lon, pickedName: p.name }),
        },
        { key: "latitude", label: "Latitude", required: true, readOnly: true, placeholder: "Filled from location", half: true, noFilter: true, maxLength: 11 },
        { key: "longitude", label: "Longitude", required: true, readOnly: true, placeholder: "Filled from location", half: true, noFilter: true, maxLength: 12 },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}