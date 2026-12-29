import { createCrudSlice } from "../createCrudSlice";
import { branchesApi } from "../../stores/branchStore";

/* Branches slice (state.branches). API: redux/stores/branchStore.ts */
const branches = createCrudSlice("branches", branchesApi, "branches");

export const { fetchAll: getAllBranches, create: createBranch, update: updateBranch, remove: deleteBranch } = branches.actions;
export default branches.reducer;
