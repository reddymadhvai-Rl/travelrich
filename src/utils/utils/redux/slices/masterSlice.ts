import { combineReducers } from "@reduxjs/toolkit";
import fuelTypes from "./master/fuelTypeSlice";
import vehicleCategory from "./master/vehicleCategorySlice";
import vehicleMake from "./master/vehicleMakeSlice";
import leaveTypes from "./master/leaveTypeSlice";
import supportTitles from "./master/supportTitleSlice";
import maritalStatuses from "./master/maritalStatusSlice";
import siteLocation from "./master/siteLocationSlice";
import routeLocation from "./master/routeLocationSlice";
import trips from "./master/tripSlice";
import expenseCategories from "./master/expenseCategorySlice";
import bloodGroups from "./master/bloodGroupSlice";
import companyTypes from "./master/companyTypeSlice";
import licenseTypes from "./master/licenseTypeSlice";
import salaryTypes from "./master/salaryTypeSlice";
import challanTypes from "./master/challanTypeSlice";
import vehicleModels from "./master/vehicleModelSlice";
import expenseSubCategories from "./master/expenseSubCategorySlice";
import expenseHeads from "./master/expenseHeadSlice";
import leaves from "./leaveSlice";
import expenses from "./expenseSlice";
import users from "./userSlice";
import challans from "./challanSlice";

/* Index only: each page's logic lives in its own slice file. state.master.<name> */
const masters = {
  fuelTypes, vehicleCategory, vehicleMake, leaveTypes, supportTitles, maritalStatuses, siteLocation, routeLocation, trips, expenseCategories, bloodGroups, companyTypes, licenseTypes, salaryTypes, challanTypes, vehicleModels, expenseSubCategories, expenseHeads, leaves, expenses, users, challans,
};
export type MasterName = keyof typeof masters;

/* same actions for every page, so DataPage can work with any of them */
export const masterActions = Object.fromEntries(Object.entries(masters).map(([k, m]) => [k, m.actions])) as Record<MasterName, typeof fuelTypes.actions>;

export const masterReducer = combineReducers(
  Object.fromEntries(Object.entries(masters).map(([k, m]) => [k, m.reducer])) as Record<MasterName, typeof fuelTypes.reducer>
);

export const selectMaster = (name: MasterName) => (state: any) => state.master[name];
