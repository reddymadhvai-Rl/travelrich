import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { getAllDrivers } from "../slices/driverSlice";
import { toast } from "../../components/Toast";

/* Drivers = employees with the Driver role. Data lives in state.drivers (slices/driverSlice.ts) */
export function useDrivers() {
  const dispatch = useAppDispatch();
  const rows = useAppSelector((st) => st.drivers.items);
  useEffect(() => {
    dispatch(getAllDrivers()).unwrap().catch((m) => toast.error(m));
  }, [dispatch]);
  return rows;
}
