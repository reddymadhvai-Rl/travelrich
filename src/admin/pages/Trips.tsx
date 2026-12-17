import { Navigation, UserRound, Car, MapPin, CalendarDays, Clock, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vOneOf, vSelectReq, firstError } from "../../common/validation";
import { tripStore, useRoutes, useStore, tripWhen } from "../../redux/stores/masterStore";
import { useDrivers } from "../../redux/stores/useDrivers";
import { useVehicles } from "../../redux/stores/vehicleStore";

const STATUS = ["Scheduled", "Ongoing", "Completed", "Cancelled"];

/* Trips: pick a Driver and Vehicle, the From / To location (both are dropdowns that list the Routes)
   and the pickup and drop date & time. */
export default function TripsPage() {
  const routes = useRoutes();
  const drivers = useDrivers().filter((d) => d.status !== "Inactive").map((d) => d.name);
  const vehicles = useVehicles().map((v) => v.number);
  /* keep the value of the record being edited selectable even if it is no longer in the list */
  const pick = (list, f, key, all, editId) => list.includes(f[key]) || all.some((x) => x.id === editId && x[key] === f[key]);

  const validate = (f, editId, all) => {
    const sameDay = f.pickupDate && f.pickupDate === f.dropDate;
    const dropBeforePickup = f.pickupDate && f.dropDate && f.dropDate < f.pickupDate;
    const dropTimeBefore = sameDay && f.pickupTime && f.dropTime && f.dropTime <= f.pickupTime;
    const sameLocation = String(f.fromLocation || "").trim() && String(f.fromLocation || "").trim().toLowerCase() === String(f.toLocation || "").trim().toLowerCase();
    return {
      driver: firstError(vSelectReq(f.driver, "Driver"), pick(drivers, f, "driver", all, editId) ? "" : "Select a driver from the list"),
      vehicle: firstError(vSelectReq(f.vehicle, "Vehicle"), pick(vehicles, f, "vehicle", all, editId) ? "" : "Select a vehicle from the list"),
      fromLocation: firstError(vSelectReq(f.fromLocation, "From location"), pick(routes, f, "fromLocation", all, editId) ? "" : "Select a From location from the list"),
      toLocation: firstError(
        vSelectReq(f.toLocation, "To location"),
        pick(routes, f, "toLocation", all, editId) ? "" : "Select a To location from the list",
        sameLocation ? "To location must be different from From location" : "",
      ),
      dropDate: dropBeforePickup ? "Drop date cannot be before the pickup date" : "",
      dropTime: dropTimeBefore ? "Drop time must be after the pickup time" : "",
      status: vOneOf(f.status, STATUS),
    };
  };

  return (
    <DataPage
      title="Trips" singular="Trip" idPrefix="TR" store={tripStore} validate={validate} noDuplicate statusFilter={STATUS}
      subtitle="Trips with driver, vehicle, from / to location and pickup / drop time"
      /* the table shows "date, time" together – the form keeps date and time separate */
      transform={(d) => ({ pickup: tripWhen(d.pickupDate, d.pickupTime), drop: tripWhen(d.dropDate, d.dropTime) })}
      tabs={[
        { label: "All Trips", icon: Navigation },
        { label: "Scheduled", icon: CalendarDays, test: (r) => r.status === "Scheduled" },
        { label: "Ongoing", icon: Activity, test: (r) => r.status === "Ongoing" },
        { label: "Completed", icon: Clock, test: (r) => r.status === "Completed" },
      ]}
      listKeys={["id", "driver", "vehicle", "fromLocation", "toLocation", "pickup", "drop", "status"]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "fromLocation", label: "From Location", icon: MapPin, primary: true },
        { key: "toLocation", label: "To Location", icon: MapPin },
        { key: "driver", label: "Driver", icon: UserRound },
        { key: "vehicle", label: "Vehicle", icon: Car },
        { key: "pickup", label: "Pickup", icon: CalendarDays },
        { key: "drop", label: "Drop", icon: CalendarDays },
        { key: "pickupDate", label: "Pickup Date", icon: CalendarDays, date: true },
        { key: "pickupTime", label: "Pickup Time", icon: Clock, time: true },
        { key: "dropDate", label: "Drop Date", icon: CalendarDays, date: true },
        { key: "dropTime", label: "Drop Time", icon: Clock, time: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "fromLocation", label: "From Location", type: "select", options: routes, required: true, placeholder: "Select from location", half: true },
        { key: "toLocation", label: "To Location", type: "select", options: routes, required: true, placeholder: "Select to location", half: true },
        { key: "driver", label: "Driver", type: "select", options: drivers, required: true, placeholder: "Select driver", half: true },
        { key: "vehicle", label: "Vehicle", type: "select", options: vehicles, required: true, placeholder: "Select vehicle", half: true },
        { key: "pickupDate", label: "Pickup Date", type: "date", required: true, half: true },
        { key: "pickupTime", label: "Pickup Time", type: "time", required: true, half: true, noFilter: true },
        { key: "dropDate", label: "Drop Date", type: "date", required: true, half: true },
        { key: "dropTime", label: "Drop Time", type: "time", required: true, half: true, noFilter: true },
        { key: "status", label: "Status", type: "select", options: STATUS, default: "Scheduled" },
      ]}
    />
  );
}