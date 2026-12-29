import { createMasterApi } from "./masterApi";
import { branchStore, ensureBranches } from "../stores/branchStore";

/* Route Location (Master Data -> Routes): the form shows the branch NAME, the API wants branchId (branch list = branchStore).
   latitude / longitude are text in the form and in the API ("17.4422"). */
export const routeLocationApi = createMasterApi("routeLocation", [], {
  before: ensureBranches,
  listParams: { branchId: "" }, // the list API also takes an optional branch filter
  toUi: (r) => ({
    ...r,
    branch: branchStore.get().find((b) => String(b.id) === String(r.branchId))?.name || (r.branchId ? `Branch #${r.branchId}` : ""),
    latitude: String(Number(r.latitude)),
    longitude: String(Number(r.longitude)),
  }),
  toApi: (f) => ({
    branchId: branchStore.get().find((b) => b.name === f.branch)?.id ?? f.branchId,
    routeLocationName: String(f.routeLocationName || "").trim(),
    latitude: String(f.latitude).trim(),
    longitude: String(f.longitude).trim(),
  }),
});
