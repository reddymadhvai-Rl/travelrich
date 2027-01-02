import { useEffect } from "react";
import { FileWarning, Car, UserRound, CalendarDays, IndianRupee, Tag, MapPin, Hash, CircleCheck, Hourglass, CreditCard, Paperclip } from "lucide-react";
import DataPage from "../../components/DataPage";
import { toast } from "../../components/Toast";
import { useAppDispatch } from "../../redux/hooks";
import { useVehicles } from "../../redux/stores/vehicleStore";
import { useDrivers } from "../../redux/stores/useDrivers";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { getAllChallanTypes } from "../../redux/slices/master/challanTypeSlice";
import { getChallanById, driverLabel, driverIdNo } from "../../redux/slices/challanSlice";
import { CHALLAN_PAY_STATUS } from "../../redux/api/challanApi";
import { vUnique, vPlace, vAmount, vRef, vFile } from "../../common/validation";

const validate = (f, editId, all) => ({
  challanNumber: vRef(f.challanNumber, "Challan number", { max: 25 })
    || vUnique(f.challanNumber, all.filter((x) => x.id !== editId).map((x) => x.challanNumber), "Challan number"),
  challanLocation: vPlace(f.challanLocation, "Challan location", { max: 100 }),
  fineAmount: vAmount(f.fineAmount, "Fine amount", { required: true, positive: true, max: 1000000 }),
  challanDocument: vFile(f.challanDocument, "Challan document", { max: 5, exts: ["pdf", "jpg", "jpeg", "png"] }),
});

/* Challans (API: /admin/challans – see redux/slices/challanSlice.ts) */
export default function ChallansPage() {
  const dispatch = useAppDispatch();
  const vehicles = useVehicles();
  const drivers = useDrivers();
  const types = useMasterRows("challanTypes"); // active types only
  /* reload the types every time the page opens, so newly added ones are in the dropdown */
  useEffect(() => { dispatch(getAllChallanTypes(undefined)).unwrap().catch((m) => toast.error(`Could not load challan types: ${m}`)); }, [dispatch]);

  return (
    <DataPage
      title="Challans" singular="Challan" idPrefix="CH" master="challans" noDuplicate noFilter validate={validate}
      loadRow={(r) => dispatch(getChallanById(r.id)).unwrap().catch((message) => { throw { response: { data: { message } } }; })}
      listKeys={["id", "challanNumber", "challanDate", "vehicle", "driver", "driverNo", "challanType", "paymentStatus"]}
      subtitle="Traffic challans raised against your vehicles and drivers"
      tabs={[
        { label: "All Challans", icon: FileWarning },
        { label: "Pending", icon: Hourglass, test: (r) => r.paymentStatus === "Pending" },
        { label: "Paid", icon: CircleCheck, test: (r) => r.paymentStatus === "Paid" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "challanNumber", label: "Challan No", icon: Hash, primary: true },
        { key: "challanDate", label: "Challan Date", icon: CalendarDays, date: true },
        { key: "vehicle", label: "Vehicle", icon: Car },
        { key: "driver", label: "Driver", icon: UserRound },
        { key: "driverNo", label: "Driver ID No", icon: Hash },
        { key: "challanType", label: "Challan Type", icon: Tag },
        { key: "challanLocation", label: "Location", icon: MapPin },
        { key: "fineAmount", label: "Fine Amount", icon: IndianRupee, money: true },
        { key: "paymentStatus", label: "Payment", icon: CreditCard, badge: true },
        { key: "challanDocument", label: "Document", icon: Paperclip, files: true },
      ]}
      fields={[
        { key: "challanNumber", label: "Challan Number", required: true, placeholder: "TS-CH-000000", half: true },
        { key: "challanDate", label: "Challan Date", type: "date", iso: true, required: true, half: true, maxToday: true },
        { key: "vehicle", label: "Vehicle Number", type: "select", options: vehicles.filter((v) => v.status !== "Inactive").map((v) => v.regNo), required: true, half: true },
        { key: "driver", label: "Driver Name", type: "select", options: drivers.map((d) => driverLabel(d, drivers)), required: true, half: true,
          autofill: (name) => ({ driverNo: driverIdNo(drivers.find((d) => driverLabel(d, drivers) === name)) }) },
        { key: "driverNo", label: "Driver ID No", readOnly: true, placeholder: "Fills when you select a driver", half: true },
        { key: "challanType", label: "Challan Type", type: "select", options: types.map((t) => t.title), required: true, half: true },
        { key: "challanLocation", label: "Challan Location", required: true, placeholder: "Where the challan was issued", half: true },
        { key: "fineAmount", label: "Fine Amount (₹)", type: "number", required: true, half: true },
        { key: "paymentStatus", label: "Payment Status", type: "select", options: CHALLAN_PAY_STATUS, required: true, default: "Pending", half: true },
        { key: "challanDocument", label: "Challan Document", type: "file", single: true },
      ]}
    />
  );
}