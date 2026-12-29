import { createMasterApi } from "./masterApi";
import { stateStore } from "../stores/masterStore";

/* States. The rows are also copied to stateStore, used by the State dropdowns. */
const base = createMasterApi("states", ["name"]);

export const stateApi = {
  ...base,
  list: async () => {
    const rows: any[] = await base.list();
    stateStore.set(rows);
    return rows;
  },
};
