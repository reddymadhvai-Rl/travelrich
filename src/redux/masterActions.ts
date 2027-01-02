import { getAllSpareDrivers, createSpareDriver, updateSpareDriver, deleteSpareDriver } from "./slices/master/spareDriverSlice";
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
import { getAllChallanTypes, createChallanType, updateChallanType, deleteChallanType } from "./slices/master/challanTypeSlice";
import { getAllVehicleModels, createVehicleModel, updateVehicleModel, deleteVehicleModel } from "./slices/master/vehicleModelSlice";
import { getAllExpenseSubCategories, createExpenseSubCategory, updateExpenseSubCategory, deleteExpenseSubCategory } from "./slices/master/expenseSubCategorySlice";
import { getAllExpenseHeads, createExpenseHead, updateExpenseHead, deleteExpenseHead } from "./slices/master/expenseHeadSlice";
import { getAllCompanies, createCompany, updateCompany, deleteCompany } from "./slices/companySlice";
import { getAllUsers } from "./slices/userSlice";
import { getAllLeaves } from "./slices/leaveSlice";
import { getAllExpenses, createExpense, updateExpense, deleteExpense } from "./slices/expenseSlice";
import { getAllChallans, createChallan, updateChallan, deleteChallan } from "./slices/challanSlice";
import { getAllBranches, createBranch, updateBranch, deleteBranch } from "./slices/master/branchSlice";
import { getAllStates, createState, updateState, deleteState } from "./slices/master/stateSlice";

import { getAllBookings, createBooking, updateBooking, deleteBooking } from "./slices/bookingSlice";
import { getAllPackageTypes, createPackageType, updatePackageType, deletePackageType } from "./slices/master/packageTypeSlice";
import { getAllQuotations, createQuotation, updateQuotation, deleteQuotation } from "./slices/quotationSlice";
import { getAllBookingStatuses } from "./slices/master/bookingStatusSlice";
import { getAllSeatingCapacities, createSeatingCapacity, updateSeatingCapacity, deleteSeatingCapacity } from "./slices/master/seatingCapacitySlice";
import { getAllTaxStatements, createTaxStatement, updateTaxStatement, deleteTaxStatement } from "./slices/master/taxSlice";

/* <DataPage master="name" /> uses this map to call the right slice. The name = the key in store.ts */
export const masterActions: Record<string, any> = {
  seatingCapacity: { fetchAll: getAllSeatingCapacities, create: createSeatingCapacity, update: updateSeatingCapacity, remove: deleteSeatingCapacity },
  taxStatements: { fetchAll: getAllTaxStatements, create: createTaxStatement, update: updateTaxStatement, remove: deleteTaxStatement },
  quotations: { fetchAll: getAllQuotations, create: createQuotation, update: updateQuotation, remove: deleteQuotation },
  bookings: { fetchAll: getAllBookings, create: createBooking, update: updateBooking, remove: deleteBooking },
  packageTypes: { fetchAll: getAllPackageTypes, create: createPackageType, update: updatePackageType, remove: deletePackageType },
  bookingStatus: { fetchAll: getAllBookingStatuses },
  states: { fetchAll: getAllStates, create: createState, update: updateState, remove: deleteState },
  branches: { fetchAll: getAllBranches, create: createBranch, update: updateBranch, remove: deleteBranch },
  fuelTypes: { fetchAll: getAllFuelTypes, create: createFuelType, update: updateFuelType, remove: deleteFuelType },
  vehicleCategory: { fetchAll: getAllVehicleCategories, create: createVehicleCategory, update: updateVehicleCategory, remove: deleteVehicleCategory },
  vehicleMake: { fetchAll: getAllVehicleMakes, create: createVehicleMake, update: updateVehicleMake, remove: deleteVehicleMake },
  leaveTypes: { fetchAll: getAllLeaveTypes, create: createLeaveType, update: updateLeaveType, remove: deleteLeaveType },
  supportTitles: { fetchAll: getAllSupportTitles, create: createSupportTitle, update: updateSupportTitle, remove: deleteSupportTitle },
  maritalStatuses: { fetchAll: getAllMaritalStatuses, create: createMaritalStatus, update: updateMaritalStatus, remove: deleteMaritalStatus },
  spareDrivers: { fetchAll: getAllSpareDrivers, create: createSpareDriver, update: updateSpareDriver, remove: deleteSpareDriver },
  siteLocation: { fetchAll: getAllSiteLocations, create: createSiteLocation, update: updateSiteLocation, remove: deleteSiteLocation },
  routeLocation: { fetchAll: getAllRouteLocations, create: createRouteLocation, update: updateRouteLocation, remove: deleteRouteLocation },
  trips: { fetchAll: getAllTrips, create: createTrip, update: updateTrip, remove: deleteTrip },
  expenseCategories: { fetchAll: getAllExpenseCategories, create: createExpenseCategory, update: updateExpenseCategory, remove: deleteExpenseCategory },
  bloodGroups: { fetchAll: getAllBloodGroups },
  companyTypes: { fetchAll: getAllCompanyTypes },
  licenseTypes: { fetchAll: getAllLicenseTypes },
  salaryTypes: { fetchAll: getAllSalaryTypes },
  responseTypes: { fetchAll: getAllResponseTypes, create: createResponseType, update: updateResponseType, remove: deleteResponseType },
  challanTypes: { fetchAll: getAllChallanTypes, create: createChallanType, update: updateChallanType, remove: deleteChallanType },
  vehicleModels: { fetchAll: getAllVehicleModels, create: createVehicleModel, update: updateVehicleModel, remove: deleteVehicleModel },
  expenseSubCategories: { fetchAll: getAllExpenseSubCategories, create: createExpenseSubCategory, update: updateExpenseSubCategory, remove: deleteExpenseSubCategory },
  expenseHeads: { fetchAll: getAllExpenseHeads, create: createExpenseHead, update: updateExpenseHead, remove: deleteExpenseHead },
  companies: { fetchAll: getAllCompanies, create: createCompany, update: updateCompany, remove: deleteCompany },
  users: { fetchAll: getAllUsers },
  leaves: { fetchAll: getAllLeaves },
  expenses: { fetchAll: getAllExpenses, create: createExpense, update: updateExpense, remove: deleteExpense },
  challans: { fetchAll: getAllChallans, create: createChallan, update: updateChallan, remove: deleteChallan },
};
