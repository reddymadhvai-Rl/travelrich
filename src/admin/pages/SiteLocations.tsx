import { MapPin, Building2, Crosshair, Ruler, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vSelectReq, vLatitude, vLongitude, vRadius } from "../../common/validation";
import { useBranches, branchStore } from "../../redux/stores/masterStore";

/* Site Locations – Master Data. Used for attendance geo-fencing:
   a branch, the GPS point of the site and the allowed radius in meters. */
export default function SiteLocationsPage() {
  const branches = useBranches();
  /* a site is accepted only when it was picked from the Google suggestions (or is the unchanged saved record) */
  const isRealPlace = (f, editId, all) => {
    const name = String(f.siteLocationName || "").trim();
    if (f.pickedName && f.pickedName === name) return true;
    const saved = all.find((x) => x.id === editId);
    return !!saved && String(saved.siteLocationName).trim() === name && String(saved.latitude) === String(f.latitude) && String(saved.longitude) === String(f.longitude);
  };
  const check = (f, editId, all) => ({
    branch: vSelectReq(f.branch, "Branch") || (branches.includes(f.branch) || all.some((x) => x.id === editId && x.branch === f.branch) ? "" : "Select a branch from the list"),
    siteLocationName: vText(f.siteLocationName, "Site location name", { min: 2, max: 100, re: /^[A-Za-z0-9][A-Za-z0-9 &/().,-]*$/, reMsg: "Site location name can contain only letters, numbers, spaces and & / ( ) . , -" })
      || (all.some((x) => x.id !== editId && x.branch === f.branch && String(x.siteLocationName).trim().toLowerCase() === String(f.siteLocationName).trim().toLowerCase()) ? "This branch already has a site with this name" : ""),
    latitude: vLatitude(f.latitude),
    longitude: vLongitude(f.longitude),
    radiusInMeters: vRadius(f.radiusInMeters),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });
  const validate = (f, editId, all) => {
    const err = check(f, editId, all);
    if (isRealPlace(f, editId, all)) return err;
    return {
      ...err,
      siteLocationName: String(f.siteLocationName || "").trim() ? "Invalid location – select a place from the suggestions" : "Site location name is required",
      latitude: "Select a location to fill Latitude",
      longitude: "Select a location to fill Longitude",
    };
  };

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
          /* Google suggestions near the selected branch; picking one fills Latitude + Longitude (read only) */
          key: "siteLocationName", label: "Site Location Name", type: "place", required: true, placeholder: "Type and select a place, e.g. Madhapur Metro", maxLength: 100,
          autofill: () => ({ latitude: "", longitude: "", pickedName: "" }), /* typing again drops the old coordinates */
          placeBias: (form) => { const b = branchStore.get().find((x) => x.name === form.branch); return b ? [b.address || b.name, b.state].filter(Boolean).join(", ") : ""; },
          onPlace: (p) => ({ latitude: p.lat, longitude: p.lon, pickedName: p.name }),
        },
        { key: "latitude", label: "Latitude", required: true, readOnly: true, placeholder: "Filled from location", half: true, noFilter: true, maxLength: 11 },
        { key: "longitude", label: "Longitude", required: true, readOnly: true, placeholder: "Filled from location", half: true, noFilter: true, maxLength: 12 },
        { key: "radiusInMeters", label: "Radius (meters)", required: true, placeholder: "e.g. 100", half: true, noFilter: true, maxLength: 4 },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
