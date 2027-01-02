import { useEffect } from "react";
import { toast } from "../../components/Toast";
import { createMasterApi, statesApi, apiError } from "../api/masterApi";
import { createStore, useStore } from "./masterStore";

/* Branches come from the API. branchStore is the shared copy used by dropdowns and name <-> id lookups;
   stateOptions holds [{ id, name }] for the Branch form (the API wants stateId). */
export const branchStore = createStore([]);
export const stateOptions = createStore([]);

const addStates = (list: any[]) => {
  const map = new Map(stateOptions.get().map((s) => [String(s.id), s]));
  list.forEach((s) => { if (s?.id && s?.name) map.set(String(s.id), { id: s.id, name: s.name }); });
  stateOptions.set([...map.values()]);
};
const stateById = (id) => stateOptions.get().find((s) => String(s.id) === String(id))?.name || "";

const base = createMasterApi("branches", [], {
  listParams: { pagination: false }, // the whole list, for the dropdowns
  toUi: (r) => {
    if (r.state?.name) addStates([r.state]);
    return { ...r, stateId: r.state?.id ?? r.stateId, state: r.state?.name || stateById(r.stateId) };
  },
  toApi: (f) => {
    const text = (k) => String(f[k] ?? "").trim();
    return {
      name: text("name"),
      code: text("code"),
      /* optional: the API rejects "", so the key is left out when empty */
      ...(text("email") ? { email: text("email") } : {}),
      stateId: stateOptions.get().find((s) => s.name === f.state)?.id,
      city: text("city"),
      contactName: text("contactName"),
      contactMobile: text("contactMobile"),
      address: text("address"),
    };
  },
});

/* States master. Also refreshes the Branch form's dropdown. */
export const statesListApi = {
  ...statesApi,
  list: async () => {
    const rows: any[] = await statesApi.list();
    stateOptions.set(rows.map((r) => ({ id: r.id, name: r.name, status: r.status })));
    return rows;
  },
};

/* if this fails, the dropdown keeps the states found on existing branches */
export const loadStates = async () => {
  try { await statesListApi.list(); }
  catch (e) { toast.error(apiError(e, "Could not load states")); }
};

let pending: Promise<any> | null = null;

export const branchesApi = {
  ...base,
  update: async (id, form) => {
    /* the user removed a saved email: send null so the server clears it */
    const had = branchStore.get().find((b) => b.id === id)?.email;
    const empty = !String(form.email ?? "").trim();
    return base.update(id, form, had && empty ? { email: null } : {});
  },
  list: async () => {
    await loadStates();
    const rows = await base.list();
    branchStore.set(rows);
    return rows;
  },
};

/* reloads the branches; calls made while one is running share it */
export const ensureBranches = () => {
  pending = pending || branchesApi.list()
    .catch((e) => { toast.error(apiError(e, "Could not load branches")); })
    .finally(() => { pending = null; });
  return pending;
};

/* all branch rows (reloaded each time a screen opens) */
export const useBranchRows = () => {
  useEffect(() => { ensureBranches(); }, []);
  return useStore(branchStore);
};
/* every branch name (active and inactive), for dropdowns */
export const useBranches = () => useBranchRows().map((r) => r.name);
