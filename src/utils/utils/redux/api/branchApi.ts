import { createMasterApi } from "./masterApi";
import { stateApi } from "./stateApi";
import { branchStore, stateStore } from "../stores/masterStore";

/* Branches. The form shows the state NAME, the API wants stateId.
   The rows are also copied to branchStore, used by Site Locations / Routes for name <-> id. */
const text = (v: any) => String(v ?? "").trim();
const stateName = (id: any) => stateStore.get().find((s: any) => String(s.id) === String(id))?.name || "";

const base = createMasterApi("branches", [], {
  listParams: { pagination: false },
  toUi: (r: any) => ({ ...r, stateId: r.state?.id ?? r.stateId, state: r.state?.name || r.stateName || stateName(r.stateId) }),
  toApi: (f: any) => ({
    name: text(f.name),
    code: text(f.code),
    email: text(f.email),
    stateId: stateStore.get().find((s: any) => s.name === f.state)?.id,
    city: text(f.city),
    contactName: text(f.contactName),
    contactMobile: text(f.contactMobile),
    address: text(f.address),
  }),
});

export const branchApi = {
  ...base,
  list: async () => {
    await stateApi.list().catch(() => []);
    const rows: any[] = await base.list();
    branchStore.set(rows);
    return rows;
  },
};
