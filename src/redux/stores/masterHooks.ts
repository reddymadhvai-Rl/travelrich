import { useEffect } from "react";
import { useAppDispatch as useDispatch, useAppSelector as useSelector } from "../hooks";
import { masterActions, selectMaster } from "../slices/masterSlice";

/* Dropdown lists for forms elsewhere in the app (loads the master from the API the first time it is needed). */
function useMasterNames(name, key = "name") {
  const dispatch = useDispatch();
  const { items, loaded, fetching } = useSelector(selectMaster(name));
  useEffect(() => { if (!loaded && !fetching) dispatch(masterActions[name].fetchAll(undefined)); }, []); // eslint-disable-line
  return items.filter((r) => r.status !== "Inactive").map((r) => r[key]);
}

export const useFuelTypes = () => useMasterNames("fuelTypes");
export const useCategories = () => useMasterNames("vehicleCategory");
export const useVehicleMakes = () => useMasterNames("vehicleMake", "title");
export const useExpenseHeads = () => useMasterNames("expenseHeads", "title");
export const useLeaveTypes = () => useMasterNames("leaveTypes", "leaveType");
export const useSupportTitles = () => useMasterNames("supportTitles", "title");
