import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "./adminSlice.js";
import statesReducer from "./statesSlice.js";
import branchesReducer from "./branchesSlice.js";
import driversReducer from "./driversSlice.js";
import companiesReducer from "./companiesSlice.js";
import expenseHeadsReducer from "./expenseHeadsSlice.js";
import fuelTypesReducer from "./fuelTypesSlice.js";
import vehicleCategoriesReducer from "./vehicleCategoriesSlice.js";
import lookupsReducer from "./lookupsSlice.js";

export const store = configureStore({
  reducer: {
    admin: adminReducer,
    states: statesReducer,
    branches: branchesReducer,
    drivers: driversReducer,
    companies: companiesReducer,
    expenseHeads: expenseHeadsReducer,
    fuelTypes: fuelTypesReducer,
    vehicleCategories: vehicleCategoriesReducer,
    lookups: lookupsReducer,
  },
  /* file uploads put File objects in thunk args / actions – they are not serializable */
  middleware: (getDefault) => getDefault({ serializableCheck: false }),
});
