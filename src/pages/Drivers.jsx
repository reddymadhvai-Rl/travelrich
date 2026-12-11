import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UserRound, UserCheck, UserX, Phone, Mail, Fingerprint, IdCard, CalendarDays, MapPin, Briefcase, IndianRupee, Activity, Droplet, Landmark,
} from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { fetchDrivers, createDriver, updateDriver, deleteDriver } from "../redux/driversSlice.js";
import { GENDERS, MARITAL, BLOOD_GROUPS, toBody, validateDriver } from "./driverShared.js";

const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);

/* Drivers – same layout as States / Branches (DataPage); data comes from redux/driversSlice.js.
   Fields follow the Dinesh Travels Employee Bio-Data form. API: /admin/drivers/list | create | update/:id | delete/:id */
export default function DriversPage() {
  const dispatch = useDispatch();
  const { list: rows, loading, saving } = useSelector((s) => s.drivers);
  const [busyId, setBusyId] = useState(null); // row currently being deleted / toggled
  const load = () => dispatch(fetchDrivers()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load drivers")));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (thunk, okMsg, failMsg, rowId = null) => {
    setBusyId(rowId);
    try {
      const res = await dispatch(thunk).unwrap();
      toast.success(res?.message || okMsg);
      await load();
      return true;
    } catch (m) { toast.error(msgOf(m, failMsg)); return false; } finally { setBusyId(null); }
  };

  const remote = {
    rows, loading, saving, busyId, reload: load,
    validate: (f, editId, all) => validateDriver(f, all.filter((x) => x.id !== editId)),
    onSave: (d, editId) => (editId !== null
      ? run(updateDriver({ id: editId, ...toBody(d) }), "Driver updated successfully", "Could not update driver")
      : run(createDriver(toBody(d)), "Driver added successfully", "Could not add driver")),
    onDelete: (r) => run(deleteDriver(r.id), "Driver deleted successfully", "Could not delete driver", r.id),
    onToggle: (r) => run(updateDriver({ id: r.id, ...toBody({ ...r, status: r.status === "Active" ? "Inactive" : "Active" }) }), "Driver updated successfully", "Could not update driver", r.id),
  };

  return (
    <DataPage
      title="Drivers" singular="Driver" idPrefix="DR" remote={remote} noDuplicate
      listKeys={["id", "name", "mobileNumber", "gender", "workLocation", "dateOfJoining", "salary", "status"]}
      quickFilters={["gender", "workLocation", "maritalStatus"]}
      viewPath={(r) => `/drivers/${r.id}`} newPath="/drivers/new" editPath={(r) => `/drivers/${r.id}/edit`}
      subtitle="Click a driver to edit their details"
      tabs={[
        { label: "All Drivers", icon: UserRound },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "Inactive", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Full Name", icon: UserRound, primary: true },
        { key: "fatherSpouseName", label: "Father's / Spouse's Name", icon: UserRound },
        { key: "dateOfBirth", label: "Date of Birth", icon: CalendarDays, date: true },
        { key: "gender", label: "Gender", icon: UserRound },
        { key: "maritalStatus", label: "Marital Status", icon: UserRound },
        { key: "bloodGroup", label: "Blood Group", icon: Droplet },
        { key: "mobileNumber", label: "Mobile Number", icon: Phone },
        { key: "alternateNumber", label: "Alternate Contact No.", icon: Phone },
        { key: "email", label: "Email ID", icon: Mail },
        { key: "permanentAddress", label: "Permanent Address", icon: MapPin },
        { key: "presentAddress", label: "Present Address", icon: MapPin },
        { key: "aadhaarNumber", label: "Aadhaar Card No.", icon: Fingerprint },
        { key: "panNumber", label: "PAN Card No.", icon: IdCard },
        { key: "dateOfJoining", label: "Date of Joining", icon: CalendarDays, date: true },
        { key: "workLocation", label: "Work Location / Site", icon: Briefcase },
        { key: "emergencyName", label: "Emergency Contact", icon: Phone },
        { key: "emergencyContactNumber", label: "Emergency Contact No.", icon: Phone },
        { key: "drivingLicenceNumber", label: "Driving Licence No.", icon: IdCard },
        { key: "drivingLicenceType", label: "Licence Type", icon: IdCard },
        { key: "drivingLicenceExpiry", label: "Licence Expiry", icon: CalendarDays, date: true },
        { key: "workingDays", label: "Working Days", icon: CalendarDays },
        { key: "accountNumber", label: "Account Number", icon: Landmark },
        { key: "ifscCode", label: "IFSC Code", icon: Landmark },
        { key: "salary", label: "Salary", icon: IndianRupee, money: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Full Name", required: true, placeholder: "Enter full name" },
        { key: "gender", label: "Gender", type: "select", options: GENDERS, half: true },
        { key: "maritalStatus", label: "Marital Status", type: "select", options: MARITAL, half: true },
        { key: "bloodGroup", label: "Blood Group", type: "select", options: BLOOD_GROUPS, half: true },
        { key: "dateOfBirth", label: "Date of Birth", type: "date", half: true },
        { key: "mobileNumber", label: "Mobile Number", type: "tel", required: true, placeholder: "Enter 10 digit mobile number", half: true },
        { key: "workLocation", label: "Work Location / Site", placeholder: "Enter work location or site", half: true },
        { key: "dateOfJoining", label: "Date of Joining", type: "date", half: true },
        { key: "salary", label: "Salary (₹)", type: "number", placeholder: "Enter salary amount", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
