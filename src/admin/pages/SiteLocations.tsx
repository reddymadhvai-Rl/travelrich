import { MapPin, Building2, Crosshair, Ruler, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vSelectReq, vLatitude, vLongitude, vRadius } from "../../common/validation";
import { useBranches, branchStore } from "../../redux/stores/masterStore";

/* Site Locations – Master Data. Used for attendance geo-fencing:
   a branch, the GPS point of the site and the allowed radius in meters. */
export default function SiteLocationsPage() {
  const branches = useBranches();
  const validate = (f, editId, all) => ({
    branch: vSelectReq(f.branch, "Branch") || (branches.includes(f.branch) || all.some((x) => x.id === editId && x.branch === f.branch) ? "" : "Select a branch from the list"),
    siteLocationName: vText(f.siteLocationName, "Site location name", { min: 2, max: 100, re: /^[A-Za-z0-9][A-Za-z0-9 &/().,-]*$/, reMsg: "Site location name can contain only letters, numbers, spaces and & / ( ) . , -" })
      || (all.some((x) => x.id !== editId && x.branch === f.branch && String(x.siteLocationName).trim().toLowerCase() === String(f.siteLocationName).trim().toLowerCase()) ? "This branch already has a site with this name" : ""),
    latitude: vLatitude(f.latitude),
    longitude: vLongitude(f.longitude),
    radiusInMeters: vRadius(f.radiusInMeters),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Site Locations" singular="Site Location" idPrefix="SL" master="siteLocation" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Branch site points and allowed radius (used for location check-in)"
      tabs={[{ label: "All Site Locations", icon: MapPin }]}
      listKeys={["id", "siteLocationName", "branch", "latitude", "longitude", "radiusInMeters", "status"]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "siteLocationName", label: "Site Location", icon: MapPin, primary: true },
        { key: "branch", label: "Branch", icon: Building2 },
        { key: "latitude", label: "Latitude", icon: Crosshair },
        { key: "longitude", label: "Longitude", icon: Crosshair },
        { key: "radiusInMeters", label: "Radius (m)", icon: Ruler },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "branch", label: "Branch", type: "select", options: branches, required: true, placeholder: "Select branch" },
        {
          /* type a place (e.g. "madhapur") -> Google suggestions near the selected branch; picking one fills Latitude + Longitude (still editable) */
          key: "siteLocationName", label: "Site Location Name", type: "place", required: true, placeholder: "Type a place, e.g. Madhapur Metro", maxLength: 100,
          placeBias: (form) => { const b = branchStore.get().find((x) => x.name === form.branch); return b ? [b.address || b.name, b.state].filter(Boolean).join(", ") : ""; },
          onPlace: (p) => ({ latitude: p.lat, longitude: p.lon }),
        },
        { key: "latitude", label: "Latitude", required: true, placeholder: "e.g. 17.4399", half: true, noFilter: true, maxLength: 11 },
        { key: "longitude", label: "Longitude", required: true, placeholder: "e.g. 78.4983", half: true, noFilter: true, maxLength: 12 },
        { key: "radiusInMeters", label: "Radius (meters)", required: true, placeholder: "e.g. 100", half: true, noFilter: true, maxLength: 4 },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
