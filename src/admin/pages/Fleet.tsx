import {
  ShoppingCart, Car, CalendarDays, IndianRupee, Tag, Hash, Store as StoreIcon, CircleCheck, Hourglass, CreditCard,
} from "lucide-react";
import DataPage from "../../components/DataPage";
import { useCategories, useFuelTypes } from "../../redux/stores/masterHooks";
import { purchaseStore, VEHICLE_BRANDS, PURCHASE_PAY_MODES, PURCHASE_PAY_STATUS } from "../../redux/stores/fleetStore";
import { vUnique, vVehicleNo, vText, vParty, vAmount, vRef, vFile } from "../../common/validation";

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
