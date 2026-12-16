import {
  UserRound, UserCheck, UserX, Phone, Mail, Fingerprint, IdCard, CalendarDays, MapPin, Briefcase, IndianRupee, Activity, Droplet, Landmark,
} from "lucide-react";
import DataPage from "../../components/DataPage";
import { driverStore } from "../../redux/stores/masterStore";
import { GENDERS, validateDriver } from "../../utils/driverShared";
import { useBloodGroups, useMaritalStatuses } from "../../redux/stores/masterHooks";

/* Drivers – same layout as States / Branches (DataPage). Add / edit happens on the full pages (DriverForm). */
export default function DriversPage() {
  const bloodGroups = useBloodGroups();
  const maritalStatuses = useMaritalStatuses();
  const validate = (f, editId, all) => validateDriver(f, all.filter((x) => x.id !== editId));

  return (
    <DataPage
      title="Drivers" singular="Driver" idPrefix="DR" store={driverStore} validate={validate} noDuplicate
      listKeys={["id", "name", "mobileNumber", "gender", "workLocation", "dateOfJoining", "salary", "status"]}
      quickFilters={["gender", "workLocation", "maritalStatus"]}
      viewPath={(r) => `/drivers/${r.id}`} newPath="/drivers/new" editPath={(r) => `/drivers/${r.id}/edit`}
      subtitle="Click a driver to edit their details"
      tabs={[
        { label: "All Drivers", icon: UserRound },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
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
        { key: "maritalStatus", label: "Marital Status", type: "select", options: maritalStatuses, half: true },
        { key: "bloodGroup", label: "Blood Group", type: "select", options: bloodGroups, half: true },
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
