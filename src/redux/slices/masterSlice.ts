import { combineReducers } from "@reduxjs/toolkit";

/* Master Data registry.
   Every Master Data module has its OWN slice file in ./master (model, thunks, reducer).
   This file only plugs them together under  state.master.<name>  so that
   <DataPage master="fuelTypes" /> and the dropdown hooks (masterHooks.ts) can find them by name.

   To add a new master:  1) add its API in redux/api  2) copy a slice file in ./master
                         3) register it in `masterActions` and `masterReducer` below. */

import fuelTypeReducer, { getAllFuelTypes, getFuelTypeById, createFuelType, updateFuelType, deleteFuelType } from "./master/fuelTypeSlice";
import vehicleCategoryReducer, { getAllVehicleCategories, getVehicleCategoryById, createVehicleCategory, updateVehicleCategory, deleteVehicleCategory } from "./master/vehicleCategorySlice";
import vehicleMakeReducer, { getAllVehicleMakes, getVehicleMakeById, createVehicleMake, updateVehicleMake, deleteVehicleMake } from "./master/vehicleMakeSlice";
import expenseHeadReducer, { getAllExpenseHeads, getExpenseHeadById, createExpenseHead, updateExpenseHead, deleteExpenseHead } from "./master/expenseHeadSlice";
import leaveTypeReducer, { getAllLeaveTypes, getLeaveTypeById, createLeaveType, updateLeaveType, deleteLeaveType } from "./master/leaveTypeSlice";
import supportTitleReducer, { getAllSupportTitles, getSupportTitleById, createSupportTitle, updateSupportTitle, deleteSupportTitle } from "./master/supportTitleSlice";
import siteLocationReducer, { getAllSiteLocations, getSiteLocationById, createSiteLocation, updateSiteLocation, deleteSiteLocation } from "./master/siteLocationSlice";

/* same 5 names for every master, so DataPage can work with any of them */
export const masterActions = {
  fuelTypes: { fetchAll: getAllFuelTypes, getById: getFuelTypeById, create: createFuelType, update: updateFuelType, remove: deleteFuelType },
  vehicleCategory: { fetchAll: getAllVehicleCategories, getById: getVehicleCategoryById, create: createVehicleCategory, update: updateVehicleCategory, remove: deleteVehicleCategory },
  vehicleMake: { fetchAll: getAllVehicleMakes, getById: getVehicleMakeById, create: createVehicleMake, update: updateVehicleMake, remove: deleteVehicleMake },
  expenseHeads: { fetchAll: getAllExpenseHeads, getById: getExpenseHeadById, create: createExpenseHead, update: updateExpenseHead, remove: deleteExpenseHead },
  leaveTypes: { fetchAll: getAllLeaveTypes, getById: getLeaveTypeById, create: createLeaveType, update: updateLeaveType, remove: deleteLeaveType },
  supportTitles: { fetchAll: getAllSupportTitles, getById: getSupportTitleById, create: createSupportTitle, update: updateSupportTitle, remove: deleteSupportTitle },
  siteLocation: { fetchAll: getAllSiteLocations, getById: getSiteLocationById, create: createSiteLocation, update: updateSiteLocation, remove: deleteSiteLocation },
};

export type MasterName = keyof typeof masterActions;

export const masterReducer = combineReducers({
  fuelTypes: fuelTypeReducer,
  vehicleCategory: vehicleCategoryReducer,
  vehicleMake: vehicleMakeReducer,
  expenseHeads: expenseHeadReducer,
  leaveTypes: leaveTypeReducer,
  supportTitles: supportTitleReducer,
  siteLocation: siteLocationReducer,
});

export const selectMaster = (name: MasterName) => (state: any) => state.master[name];
