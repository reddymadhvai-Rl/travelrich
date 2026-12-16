import {
  ShoppingCart, FileWarning, Car, UserRound, CalendarDays, IndianRupee, Wallet, FileText, Tag, MapPin, Activity,
  Hash, Store as StoreIcon, CircleCheck, Hourglass, Building2, Phone, Fuel, Layers, Snowflake, Package, CreditCard,
  Mail, Landmark, Paperclip,
} from "lucide-react";
import DataPage from "../../components/DataPage";
import { useVehicles } from "../../redux/stores/vehicleStore";
import { useCategories, useFuelTypes } from "../../redux/stores/masterHooks";
import { purchaseStore, challanStore, CHALLAN_TYPES, CHALLAN_PAY_STATUS, VEHICLE_BRANDS, PURCHASE_PAY_MODES, PURCHASE_PAY_STATUS } from "../../redux/stores/fleetStore";
import { addDays, fmtDate } from "../../utils/helpers";
import { vUnique, vVehicleNo, vText, vParty, vPlace, vAmount, vRef, vFile } from "../../common/validation";

/* ---- form rules (DataPage already checks required fields; these add format / range rules) ---- */
const DOC = { max: 5, exts: ["pdf", "jpg", "jpeg", "png"] };
const validatePurchase = (f, editId, all) => ({
  vehicleNo: vVehicleNo(f.vehicleNo) || vUnique(String(f.vehicleNo).replace(/[\s-]/g, ""), all.filter((x) => x.id !== editId).map((x) => String(x.vehicleNo).replace(/[\s-]/g, "")), "Vehicle number"),
  model: vText(f.model, "Vehicle model", { min: 2, max: 40, re: /^[A-Za-z0-9][A-Za-z0-9 .+/-]*$/, reMsg: "Vehicle model contains invalid characters" }),
  sellerName: vParty(f.sellerName, "Seller / dealer name"),
  invoiceNo: vRef(f.invoiceNo, "Invoice number"),
  total: vAmount(f.total, "Purchase amount", { required: true, positive: true }),
  docInvoice: vFile(f.docInvoice, "Vehicle invoice", DOC),
});
const validateChallan = (f, editId, all) => ({
  vehicle: f.vehicle ? vVehicleNo(f.vehicle) : "",
  challanNo: vRef(f.challanNo, "Challan number", { max: 25 }) || (f.challanNo ? vUnique(f.challanNo, all.filter((x) => x.id !== editId).map((x) => x.challanNo), "Challan number") : ""),
  location: vPlace(f.location, "Challan location", { required: false, max: 100 }),
  driverNo: vRef(f.driverNo, "Driver ID number", { min: 1, max: 15 }),
  fine: vAmount(f.fine, "Fine amount", { required: true, positive: true, max: 1000000 }),
  document: vFile(f.document, "Challan document", DOC),
});

/* ---- sample data ---- */
const drivers = [
  { id: 1, aadhaar: "4821 7305 1196", name: "Ramesh Kumar", phone: "98480 11122", license: "TS0920190012345", expiry: fmtDate(addDays(210)), status: "On Duty", notes: "8 years experience, outstation trips" },
  { id: 2, aadhaar: "5932 1048 7731", name: "Suresh Reddy", phone: "99890 22334", license: "TS0820180054321", expiry: fmtDate(addDays(45)), status: "On Duty", notes: "Licence renewal due soon" },
  { id: 3, aadhaar: "3076 8812 4459", name: "Mahesh Goud", phone: "90000 33445", license: "AP2820170098765", expiry: fmtDate(addDays(400)), status: "On Duty", notes: "Heavy vehicle (bus) licence" },
  { id: 4, aadhaar: "6410 2297 8803", name: "Anil Yadav", phone: "98660 44556", license: "TS1020200011223", expiry: fmtDate(addDays(12)), status: "Off Duty", notes: "Licence expires in 12 days" },
  { id: 5, aadhaar: "7154 9031 2264", name: "Venkat Rao", phone: "97010 55667", license: "TS0720160077889", expiry: fmtDate(addDays(300)), status: "On Duty", notes: "Family & tourist trips" },
  { id: 6, aadhaar: "2289 5546 1073", name: "Kiran Kumar", phone: "96030 66778", license: "TS0920210033445", expiry: fmtDate(addDays(520)), status: "Off Duty", notes: "Mini bus specialist" },
  { id: 7, aadhaar: "8803 1472 6615", name: "Prasad N", phone: "94400 77889", license: "AP0920190066778", expiry: fmtDate(addDays(260)), status: "On Duty", notes: "Highway driver" },
  { id: 8, aadhaar: "9167 3350 4928", name: "Naresh B", phone: "93900 88990", license: "TS1220180044556", expiry: fmtDate(addDays(330)), status: "On Duty", notes: "Corporate & airport pickups" },
];



const driverNames = drivers.map((d) => d.name);
const STATUS = ["Active", "Inactive"];
const statusField = { key: "status", label: "Status", type: "select", options: STATUS, default: "Active", half: true };
const statusCol = { key: "status", label: "Status", icon: Activity, badge: true };

/* ======================= Vehicle Purchases (popup – important fields only) ======================= */
export const PurchasesPage = () => {
  const categories = useCategories();
  const fuelTypes = useFuelTypes();
  return (
    <DataPage
      title="Vehicle Purchases" singular="Vehicle Purchase" idPrefix="PU" store={purchaseStore} noDuplicate validate={validatePurchase}
      subtitle="Vehicles purchased – seller, invoice, amount and payment"
      tabs={[
        { label: "All Purchases", icon: ShoppingCart },
        { label: "Payment Pending", icon: Hourglass, test: (r) => r.payStatus !== "Paid" },
        { label: "Paid", icon: CircleCheck, test: (r) => r.payStatus === "Paid" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "vehicleNo", label: "Vehicle Number", icon: Car, primary: true },
        { key: "brand", label: "Brand", icon: Tag },
        { key: "model", label: "Model", icon: Car },
        { key: "purchaseDate", label: "Purchase Date", icon: CalendarDays, date: true },
        { key: "sellerName", label: "Seller / Dealer", icon: StoreIcon },
        { key: "invoiceNo", label: "Invoice No", icon: Hash },
        { key: "total", label: "Purchase Amount", icon: IndianRupee, money: true },
        { key: "payStatus", label: "Payment", icon: CreditCard, badge: true },
      ]}
      fields={[
        { key: "vehicleNo", label: "Vehicle Number", required: true, placeholder: "TS09AB1234", half: true },
        { key: "category", label: "Vehicle Category", type: "select", options: categories, required: true, half: true },
        { key: "brand", label: "Vehicle Brand", type: "select", options: VEHICLE_BRANDS, required: true, half: true },
        { key: "model", label: "Vehicle Model", required: true, placeholder: "Innova Crysta", half: true },
        { key: "fuel", label: "Fuel Type", type: "select", options: fuelTypes, half: true },
        { key: "purchaseDate", label: "Purchase Date", type: "date", required: true, maxToday: true, half: true },
        { key: "sellerName", label: "Seller / Dealer Name", required: true, half: true },
        { key: "invoiceNo", label: "Invoice Number", half: true },
        { key: "total", label: "Purchase Amount (₹)", type: "number", required: true, half: true },
        { key: "payMode", label: "Payment Mode", type: "select", options: PURCHASE_PAY_MODES, half: true },
        { key: "payStatus", label: "Payment Status", type: "select", options: PURCHASE_PAY_STATUS, required: true, default: "Pending", half: true },
        { key: "docInvoice", label: "Vehicle Invoice", type: "file", half: true },
      ]}
    />
  );
};

/* ======================= Vehicle Challans (popup – important fields only) ======================= */
export const ChallansPage = () => {
  const vehicles = useVehicles();
  return (
    <DataPage
      title="Challans" singular="Challan" idPrefix="CH" store={challanStore} noDuplicate validate={validateChallan}
      subtitle="Traffic challans raised against your vehicles and drivers"
      tabs={[
        { label: "All Challans", icon: FileWarning },
        { label: "Pending", icon: Hourglass, test: (r) => r.payStatus === "Pending" },
        { label: "Paid", icon: CircleCheck, test: (r) => r.payStatus === "Paid" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "challanNo", label: "Challan No", icon: Hash, primary: true },
        { key: "date", label: "Challan Date", icon: CalendarDays, date: true },
        { key: "vehicle", label: "Vehicle", icon: Car },
        { key: "driver", label: "Driver", icon: UserRound },
        { key: "challanType", label: "Challan Type", icon: Tag },
        { key: "location", label: "Location", icon: MapPin },
        { key: "fine", label: "Fine Amount", icon: IndianRupee, money: true },
        { key: "payStatus", label: "Payment", icon: CreditCard, badge: true },
      ]}
      transform={(d) => ({ total: d.fine })}
      fields={[


        { key: "challanNo", label: "Challan Number", placeholder: "TS-CH-000000", half: true },
        { key: "date", label: "Challan Date", type: "date", required: true, maxToday: true, half: true },
        { key: "vehicle", label: "Vehicle Number", type: "select", options: vehicles.map((v) => v.regNo), required: true, half: true },
        { key: "driver", label: "Driver Name", type: "select", options: driverNames, half: true },

        { key: "driverNo", label: "Driver ID  Number", placeholder: "001", half: true }, { key: "challanType", label: "Challan Type", type: "select", options: CHALLAN_TYPES, required: true, half: true },
        { key: "location", label: "Challan Location", placeholder: "Where the challan was issued", half: true },
        { key: "fine", label: "Fine Amount (₹)", type: "number", required: true, half: true },
        { key: "payStatus", label: "Payment Status", type: "select", options: CHALLAN_PAY_STATUS, required: true, default: "Pending", half: true },
        { key: "document", label: "Challan Document", type: "file" },
      ]}
    />
  );
};
