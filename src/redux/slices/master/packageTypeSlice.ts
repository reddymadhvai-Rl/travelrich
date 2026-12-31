import { createCrudSlice } from "../createCrudSlice";
import { packageTypesApi } from "../../api/masterApi";

/* Package types slice (state.packageTypes) */
const packageType = createCrudSlice("packageTypes", packageTypesApi, "package types");
export const { fetchAll: getAllPackageTypes, create: createPackageType, update: updatePackageType, remove: deletePackageType } = packageType.actions;
export default packageType.reducer;
