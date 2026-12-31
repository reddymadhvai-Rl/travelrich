import { useEffect } from "react";
import { useAppDispatch as useDispatch, useAppSelector as useSelector } from "../hooks";
import { masterActions } from "../masterActions";
import { MARITAL, BLOOD_GROUPS, DL_TYPES } from "../../utils/driverShared";

/* full active rows (not only names) – for dependent dropdowns */
export function useMasterRows(name) {
  const dispatch = useDispatch();
  const { items, loaded, fetching } = useSelector((st: any) => st[name]);
  useEffect(() => { if (!loaded && !fetching) dispatch(masterActions[name].fetchAll(undefined)); }, []); // eslint-disable-line
  return items.filter((r) => r.status !== "Inactive");
}

/* Dropdown lists for forms elsewhere in the app (loads the master from the API the first time it is needed). */
function useMasterNames(name, key = "name") {
  const dispatch = useDispatch();
  const { items, loaded, fetching } = useSelector((st: any) => st[name]);
  useEffect(() => { if (!loaded && !fetching) dispatch(masterActions[name].fetchAll(undefined)); }, []); // eslint-disable-line
  return items.filter((r) => r.status !== "Inactive").map((r) => r[key]);
}

/* until the master has rows, the built-in list keeps the profile forms usable */
const orDefault = (names: any[], fallback: string[]) => (names.length ? names : fallback);
export const useMaritalStatuses = () => orDefault(useMasterNames("maritalStatuses", "maritalStatus"), MARITAL);
export const useBloodGroups = () => orDefault(useMasterNames("bloodGroups", "bloodGroup"), BLOOD_GROUPS);

export const useCompanyTypes = (fallback: string[]) => orDefault(useMasterNames("companyTypes"), fallback);

export const useLicenseTypes = () => orDefault(useMasterNames("licenseTypes"), DL_TYPES);

export const useFuelTypes = () => useMasterNames("fuelTypes");
export const useCategories = () => useMasterNames("vehicleCategory");
export const useVehicleMakes = () => useMasterNames("vehicleMake", "title");
export const useVehicleModels = () => useMasterNames("vehicleModels");
export const useExpenseSubCategories = () => useMasterNames("expenseSubCategories", "expenseSubCategory");
export const useExpenseCategories = () => useMasterNames("expenseCategories", "expenseCategory");
export const useExpenseHeads = () => useMasterNames("expenseHeads", "title");
export const useLeaveTypes = () => useMasterNames("leaveTypes", "leaveType");
/* active Route Locations (full rows: name + coordinates) – the From / To dropdowns of Trips */
export const useRouteLocations = () => useMasterRows("routeLocation");
export const useSupportTitles = () => useMasterNames("supportTitles", "title");

/* "5+1 seater" -> "5+1" */
export const seatCode = (name) => String(name ?? "").match(/\d{1,2}(\s*\+\s*\d{1,2})?/)?.[0].replace(/\s+/g, "") || "";

/* active Seating Capacities as { label, value }. Vehicles store "5+1"; bookings and company routes store a number (5). */
export function useSeatingOptions(numeric = false) {
  const options = useMasterRows("seatingCapacity")
    .map((r) => ({ label: String(r.name), value: numeric ? seatCode(r.name).split("+")[0] : seatCode(r.name) }))
    .filter((o) => o.value);
  return options.filter((o, i) => options.findIndex((x) => x.value === o.value) === i);
}
