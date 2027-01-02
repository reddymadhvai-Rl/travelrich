import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "./slices/authSlice";
import fuelTypesReducer from "./slices/master/fuelTypeSlice";
import vehicleCategoryReducer from "./slices/master/vehicleCategorySlice";
import vehicleMakeReducer from "./slices/master/vehicleMakeSlice";
import leaveTypesReducer from "./slices/master/leaveTypeSlice";
import supportTitlesReducer from "./slices/master/supportTitleSlice";
import maritalStatusesReducer from "./slices/master/maritalStatusSlice";
import siteLocationReducer from "./slices/master/siteLocationSlice";
import spareDriverReducer from "./slices/master/spareDriverSlice";
import routeLocationReducer from "./slices/master/routeLocationSlice";
import tripsReducer from "./slices/master/tripSlice";
import expenseCategoriesReducer from "./slices/master/expenseCategorySlice";
import bloodGroupsReducer from "./slices/master/bloodGroupSlice";
import companyTypesReducer from "./slices/master/companyTypeSlice";
import licenseTypesReducer from "./slices/master/licenseTypeSlice";
import salaryTypesReducer from "./slices/master/salaryTypeSlice";
import responseTypesReducer from "./slices/master/responseTypeSlice";
import challanTypesReducer from "./slices/master/challanTypeSlice";
import vehicleModelsReducer from "./slices/master/vehicleModelSlice";
import expenseSubCategoriesReducer from "./slices/master/expenseSubCategorySlice";
import expenseHeadsReducer from "./slices/master/expenseHeadSlice";
import usersReducer from "./slices/userSlice";
import leavesReducer from "./slices/leaveSlice";
import expensesReducer from "./slices/expenseSlice";
import challansReducer from "./slices/challanSlice";
import vehiclesReducer from "./slices/vehicleSlice";
import driversReducer from "./slices/driverSlice";
import employeeReducer from "./slices/employeeSlice";
import companiesReducer from "./slices/companySlice";
import attendanceReducer from "./slices/attendanceSlice";
import branchesReducer from "./slices/master/branchSlice";
import bookingsReducer from "./slices/bookingSlice";
import packageTypesReducer from "./slices/master/packageTypeSlice";
import bookingStatusReducer from "./slices/master/bookingStatusSlice";
import statesReducer from "./slices/master/stateSlice";
import quotationsReducer from "./slices/quotationSlice";
import vehicleChecklistsReducer from "./slices/master/vehicleChecklistSlice";
import seatingCapacityReducer from "./slices/master/seatingCapacitySlice";
import taxStatementsReducer from "./slices/master/taxSlice";

/* every API page has its own slice, listed here */
export const store = configureStore({
  reducer: {
    admin: adminReducer,
    branches: branchesReducer,
    states: statesReducer,
    quotations: quotationsReducer,
    fuelTypes: fuelTypesReducer,
    vehicleCategory: vehicleCategoryReducer,
    vehicleMake: vehicleMakeReducer,
    leaveTypes: leaveTypesReducer,
    supportTitles: supportTitlesReducer,
    maritalStatuses: maritalStatusesReducer,
    siteLocation: siteLocationReducer,
    spareDrivers: spareDriverReducer,
    routeLocation: routeLocationReducer,
    trips: tripsReducer,
    expenseCategories: expenseCategoriesReducer,
    bloodGroups: bloodGroupsReducer,
    companyTypes: companyTypesReducer,
    licenseTypes: licenseTypesReducer,
    salaryTypes: salaryTypesReducer,
    responseTypes: responseTypesReducer,
    challanTypes: challanTypesReducer,
    vehicleModels: vehicleModelsReducer,
    expenseSubCategories: expenseSubCategoriesReducer,
    expenseHeads: expenseHeadsReducer,
    users: usersReducer,
    leaves: leavesReducer,
    expenses: expensesReducer,
    challans: challansReducer,
    vehicles: vehiclesReducer,
    drivers: driversReducer,
    employee: employeeReducer,
    attendance: attendanceReducer,
    companies: companiesReducer,
    bookings: bookingsReducer,
    packageTypes: packageTypesReducer,
    bookingStatus: bookingStatusReducer,
    vehicleChecklists: vehicleChecklistsReducer,
    seatingCapacity: seatingCapacityReducer,
    taxStatements: taxStatementsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
