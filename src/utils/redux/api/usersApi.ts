import api from "../../utils/axiosInstance";
import { ENDPOINTS } from "../../config/config";

/* Users (admin / supervisor / driver) for "Spent By" style dropdowns
     POST /auth/getUsers  { roleId: "" }  ->  [{ id, mobile, name }] */
export const usersApi = {
  list: async () => {
    const { data } = await api.post(ENDPOINTS.auth.getUsers, { roleId: "" });
    const rows = Array.isArray(data) ? data : data?.data || [];
    return rows.map((u) => ({ id: u.id, name: u.name || "", mobile: u.mobile || "" }));
  },
};
