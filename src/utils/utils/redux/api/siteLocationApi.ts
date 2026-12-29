import { createMasterApi } from "./masterApi";
import { branchStore, ensureBranches } from "../stores/branchStore";

/* Site Location: the form shows the branch NAME, the API wants branchId (branch list = branchStore).
   latitude / longitude / radius are typed as text in the form and sent as numbers. */
export const siteLocationApi = createMasterApi("siteLocation", [], {
  before: ensureBranches,
  listParams: { branchId: "" }, // the list API also takes an optional branch filter
  toUi: (r) => ({
    ...r,
    branch: branchStore.get().find((b) => String(b.id) === String(r.branchId))?.name || (r.branchId ? `Branch #${r.branchId}` : ""),
    latitude: String(Number(r.latitude)),
    longitude: String(Number(r.longitude)),
    radiusInMeters: String(r.radiusInMeters ?? ""),
  }),
  toApi: (f) => ({
    branchId: branchStore.get().find((b) => b.name === f.branch)?.id ?? f.branchId,
    siteLocationName: String(f.siteLocationName || "").trim(),
    latitude: Number(f.latitude),
    longitude: Number(f.longitude),
    radiusInMeters: Number(f.radiusInMeters),
  }),
});
