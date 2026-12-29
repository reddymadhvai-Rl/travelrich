import { createCrudSlice } from "../createCrudSlice";
import { statesListApi } from "../../stores/branchStore";

/* States slice (state.states) */
const states = createCrudSlice("states", statesListApi, "states");

export const { fetchAll: getAllStates, create: createState, update: updateState, remove: deleteState } = states.actions;
export default states.reducer;
