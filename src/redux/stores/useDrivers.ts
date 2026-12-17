import { useEffect, useState } from "react";
import { employeeApi, roleIdOf } from "../api/employeeApi";
import { apiError } from "../api/masterApi";
import { toast } from "../../components/Toast";

/* Drivers = employees with the Driver role (API: /admin/employees/list, roleId 3) */
export function useDrivers() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    let on = true;
    employeeApi.list(roleIdOf("Driver"))
      .then((list) => on && setRows(list.map((d: any) => ({ ...d, id: d.id ?? `USR-${d.authId}` }))))
      .catch((e) => toast.error(apiError(e, "Could not load the drivers")));
    return () => { on = false; };
  }, []);
  return rows;
}
