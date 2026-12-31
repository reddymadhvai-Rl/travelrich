import { useEffect, useState } from "react";
import { Navigation, UserRound, Car, MapPin, CalendarDays, Clock, Activity, Gauge, Camera } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vSelectReq, firstError } from "../../common/validation";
import { useDrivers } from "../../redux/stores/useDrivers";
import { useVehicles } from "../../redux/stores/vehicleStore";
import { toast } from "../../components/Toast";
import { apiError } from "../../redux/api/masterApi";
import { TRIP_STATUS, tripApi, getTripLocations } from "../../redux/api/tripApi";

/* Trips (API /trips): pick a Driver and Vehicle (dropdowns), the From / To location (company and route locations from /trips/locations) and the trip date,
   pickup time and drop time. The status is set by the driver app (start / end) – the admin cannot edit it.
   Edit and Delete exist only while the trip is still New (not started). */
const photo = (url) => <a href={url} target="_blank" rel="noreferrer">View photo</a>;

export default function TripsPage() {
  const [locations, setLocations] = useState<any[]>([]);
  useEffect(() => {
    getTripLocations().then(setLocations).catch((e) => toast.error(apiError(e, "Failed to load locations")));
  }, []);
  const locationNames = [...new Set(locations.map((l) => l.label))] as string[];
  const findLocation = (v) => locations.find((l) => l.label === v);
  const driverRows = useDrivers().filter((d: any) => d.status !== "Inactive");
  const drivers = driverRows.map((d: any) => d.name);
  const vehicleRows = useVehicles() as any[];
  const vehicles = vehicleRows.map((v) => v.number);
  /* keep the value of the record being edited selectable even if it is no longer in the list */
  const pick = (list, f, key, all, editId) => list.includes(f[key]) || all.some((x) => x.id === editId && x[key] === f[key]);

  const validate = (f, editId, all) => {
    const dropTimeBefore = f.pickupTime && f.dropTime && f.dropTime <= f.pickupTime;
    const place = (v) => String(findLocation(v)?.location || v || "").trim().toLowerCase();
    const sameLocation = place(f.fromLocation) && place(f.fromLocation) === place(f.toLocation);
    const today = new Date().toLocaleDateString("en-CA");
    const oldDate = f.tripDate && f.tripDate < today && !all.some((x) => x.id === editId && x.tripDate === f.tripDate);
    return {
      tripDate: oldDate ? "Trip date cannot be in the past" : "",
      driver: firstError(vSelectReq(f.driver, "Driver"), pick(drivers, f, "driver", all, editId) ? "" : "Select a driver from the list"),
      vehicle: firstError(vSelectReq(f.vehicle, "Vehicle"), pick(vehicles, f, "vehicle", all, editId) ? "" : "Select a vehicle from the list"),
      fromLocation: firstError(vSelectReq(f.fromLocation, "From location"), pick(locationNames, f, "fromLocation", all, editId) ? "" : "Select a From location from the list"),
      toLocation: firstError(
        vSelectReq(f.toLocation, "To location"),
        pick(locationNames, f, "toLocation", all, editId) ? "" : "Select a To location from the list",
        sameLocation ? "To location must be different from From location" : "",
      ),
      dropTime: dropTimeBefore ? "Drop time must be after the pickup time" : "",
    };
  };

  /* ids and coordinates the API needs, resolved from the picked names (runs before the create / update call) */
  const transform = (d) => {
    const from = findLocation(d.fromLocation);
    const to = findLocation(d.toLocation);
    return {
      /* the API's empId is the driver's login id (authId), not the employee-details id */
      empId: driverRows.find((x: any) => x.name === d.driver)?.authId,
      vehicleId: vehicleRows.find((x) => x.number === d.vehicle)?.id,
      ...(from ? { fromLocation: from.location, fromLatitude: from.latitude, fromLongitude: from.longitude } : {}),
      ...(to ? { toLocation: to.location, toLatitude: to.latitude, toLongitude: to.longitude } : {}),
    };
  };

  return (
    <DataPage
      title="Trips" singular="Trip" idPrefix="TR" master="trips" validate={validate} noDuplicate noFilter statusFilter={TRIP_STATUS}
      subtitle="Trips with driver, vehicle, from / to location, date and pickup / drop time"
      transform={transform}
      canEdit={(r) => r.statusNo === 1}
      loadRow={(r) => tripApi.getById(r.id)}
      tabs={[
        { label: "All Trips", icon: Navigation },
        { label: "New", icon: CalendarDays, test: (r) => r.status === "New" },
        { label: "Ongoing", icon: Activity, test: (r) => r.status === "Ongoing" },
        { label: "Completed", icon: Clock, test: (r) => r.status === "Completed" },
        { label: "Cancelled", icon: Clock, test: (r) => r.status === "Cancelled" },
      ]}
      listKeys={["id", "driver", "vehicle", "fromLocation", "toLocation", "tripDate", "pickupTime", "dropTime", "createdByName", "status"]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "fromLocation", label: "From Location", icon: MapPin, primary: true },
        { key: "toLocation", label: "To Location", icon: MapPin },
        { key: "driver", label: "Driver", icon: UserRound },
        { key: "vehicle", label: "Vehicle", icon: Car },
        { key: "tripDate", label: "Trip Date", icon: CalendarDays, date: true },
        { key: "pickupTime", label: "Pickup Time", icon: Clock, time: true },
        { key: "dropTime", label: "Drop Time", icon: Clock, time: true },
        // { key: "createdByName", label: "Created By", icon: UserRound },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "fromLocation", label: "From Location", type: "select", options: locationNames, required: true, placeholder: "Select from location", half: true },
        { key: "toLocation", label: "To Location", type: "select", options: locationNames, required: true, placeholder: "Select to location", half: true },
        { key: "driver", label: "Driver", type: "select", options: drivers, required: true, placeholder: "Select driver", half: true },
        { key: "vehicle", label: "Vehicle", type: "select", options: vehicles, required: true, placeholder: "Select vehicle", half: true },
        { key: "tripDate", label: "Trip Date", type: "date", iso: true, minToday: true, required: true },
        { key: "pickupTime", label: "Pickup Time", type: "time", required: true, half: true, noFilter: true },
        { key: "dropTime", label: "Drop Time", type: "time", required: true, half: true, noFilter: true },
      ]}
      viewFields={[
        { key: "startMeterReading", label: "Start Meter Reading", icon: Gauge, noFilter: true },
        { key: "endMeterReading", label: "End Meter Reading", icon: Gauge, noFilter: true },
        { key: "tripStartAt", label: "Started At", icon: Clock, noFilter: true },
        { key: "startLatitude", label: "Start Latitude", icon: MapPin, noFilter: true },
        { key: "startLongitude", label: "Start Longitude", icon: MapPin, noFilter: true },
        { key: "startMeterPhoto", label: "Start Meter Photo", icon: Camera, noFilter: true, display: photo },
        { key: "tripEndAt", label: "Ended At", icon: Clock, noFilter: true },
        { key: "endLatitude", label: "End Latitude", icon: MapPin, noFilter: true },
        { key: "endLongitude", label: "End Longitude", icon: MapPin, noFilter: true },
        { key: "endMeterPhoto", label: "End Meter Photo", icon: Camera, noFilter: true, display: photo },
        { key: "createdByName", label: "Created By", icon: UserRound, noFilter: true },
        { key: "createdAt", label: "Created At", icon: CalendarDays, noFilter: true },
      ]}
    />
  );
}