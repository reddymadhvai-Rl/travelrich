import { getAllFuelTypes, createFuelType, updateFuelType, deleteFuelType } from "./slices/master/fuelTypeSlice";
import { getAllVehicleCategories, createVehicleCategory, updateVehicleCategory, deleteVehicleCategory } from "./slices/master/vehicleCategorySlice";
import { getAllVehicleMakes, createVehicleMake, updateVehicleMake, deleteVehicleMake } from "./slices/master/vehicleMakeSlice";
import { getAllLeaveTypes, createLeaveType, updateLeaveType, deleteLeaveType } from "./slices/master/leaveTypeSlice";
import { getAllSupportTitles, createSupportTitle, updateSupportTitle, deleteSupportTitle } from "./slices/master/supportTitleSlice";
import { getAllMaritalStatuses, createMaritalStatus, updateMaritalStatus, deleteMaritalStatus } from "./slices/master/maritalStatusSlice";
import { getAllSiteLocations, createSiteLocation, updateSiteLocation, deleteSiteLocation } from "./slices/master/siteLocationSlice";
import { getAllRouteLocations, createRouteLocation, updateRouteLocation, deleteRouteLocation } from "./slices/master/routeLocationSlice";
import { getAllTrips, createTrip, updateTrip, deleteTrip } from "./slices/master/tripSlice";
import { getAllExpenseCategories, createExpenseCategory, updateExpenseCategory, deleteExpenseCategory } from "./slices/master/expenseCategorySlice";
import { getAllBloodGroups } from "./slices/master/bloodGroupSlice";
import { getAllCompanyTypes } from "./slices/master/companyTypeSlice";
import { getAllLicenseTypes } from "./slices/master/licenseTypeSlice";
import { getAllSalaryTypes } from "./slices/master/salaryTypeSlice";
import { getAllResponseTypes, createResponseType, updateResponseType, deleteResponseType } from "./slices/master/responseTypeSlice";
import { getAllVehicleChecklists, createVehicleChecklist, updateVehicleChecklist, deleteVehicleChecklist } from "./slices/master/vehicleChecklistSlice";
import { getAllChallanTypes, createChallanType, updateChallanType, deleteChallanType } from "./slices/master/challanTypeSlice";
import { getAllVehicleModels, createVehicleModel, updateVehicleModel, deleteVehicleModel } from "./slices/master/vehicleModelSlice";
import { getAllExpenseSubCategories, createExpenseSubCategory, updateExpenseSubCategory, deleteExpenseSubCategory } from "./slices/master/expenseSubCategorySlice";
import { getAllExpenseHeads, createExpenseHead, updateExpenseHead, deleteExpenseHead } from "./slices/master/expenseHeadSlice";
import { getAllUsers } from "./slices/userSlice";
import { getAllLeaves } from "./slices/leaveSlice";
import { getAllExpenses, createExpense, updateExpense, deleteExpense } from "./slices/expenseSlice";
import { getAllChallans, createChallan, updateChallan, deleteChallan } from "./slices/challanSlice";

/* <DataPage master="name" /> uses this map to call the right slice. The name = the key in store.ts */
export const masterActions: Record<string, any> = {
  fuelTypes: { fetchAll: getAllFuelTypes, create: createFuelType, update: updateFuelType, remove: deleteFuelType },
  vehicleCategory: { fetchAll: getAllVehicleCategories, create: createVehicleCategory, update: updateVehicleCategory, remove: deleteVehicleCategory },
  vehicleMake: { fetchAll: getAllVehicleMakes, create: createVehicleMake, update: updateVehicleMake, remove: deleteVehicleMake },
  leaveTypes: { fetchAll: getAllLeaveTypes, create: createLeaveType, update: updateLeaveType, remove: deleteLeaveType },
  supportTitles: { fetchAll: getAllSupportTitles, create: createSupportTitle, update: updateSupportTitle, remove: deleteSupportTitle },
  maritalStatuses: { fetchAll: getAllMaritalStatuses, create: createMaritalStatus, update: updateMaritalStatus, remove: deleteMaritalStatus },
  siteLocation: { fetchAll: getAllSiteLocations, create: createSiteLocation, update: updateSiteLocation, remove: deleteSiteLocation },
  routeLocation: { fetchAll: getAllRouteLocations, create: createRouteLocation, update: updateRouteLocation, remove: deleteRouteLocation },
  trips: { fetchAll: getAllTrips, create: createTrip, update: updateTrip, remove: deleteTrip },
  expenseCategories: { fetchAll: getAllExpenseCategories, create: createExpenseCategory, update: updateExpenseCategory, remove: deleteExpenseCategory },
  bloodGroups: { fetchAll: getAllBloodGroups },
  companyTypes: { fetchAll: getAllCompanyTypes },
  licenseTypes: { fetchAll: getAllLicenseTypes },
  salaryTypes: { fetchAll: getAllSalaryTypes },
  responseTypes: { fetchAll: getAllResponseTypes, create: createResponseType, update: updateResponseType, remove: deleteResponseType },
  vehicleChecklists: { fetchAll: getAllVehicleChecklists, create: createVehicleChecklist, update: updateVehicleChecklist, remove: deleteVehicleChecklist },
  challanTypes: { fetchAll: getAllChallanTypes, create: createChallanType, update: updateChallanType, remove: deleteChallanType },
  vehicleModels: { fetchAll: getAllVehicleModels, create: createVehicleModel, update: updateVehicleModel, remove: deleteVehicleModel },
  expenseSubCategories: { fetchAll: getAllExpenseSubCategories, create: createExpenseSubCategory, update: updateExpenseSubCategory, remove: deleteExpenseSubCategory },
  expenseHeads: { fetchAll: getAllExpenseHeads, create: createExpenseHead, update: updateExpenseHead, remove: deleteExpenseHead },
  users: { fetchAll: getAllUsers },
  leaves: { fetchAll: getAllLeaves },
  expenses: { fetchAll: getAllExpenses, create: createExpense, update: updateExpense, remove: deleteExpense },
  challans: { fetchAll: getAllChallans, create: createChallan, update: updateChallan, remove: deleteChallan },
};
