import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import DateField from "../../components/DateField";
import TimeField from "../../components/TimeField";
import SearchSelect from "../../components/Select";
import { useStore } from "../../redux/stores/masterStore";
import { useDrivers } from "../../redux/stores/useDrivers";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getAllCompanies } from "../../redux/slices/companySlice";
import { bookingStore, packageStore, packageTotal, bookingSubTotal, bookingCGST, bookingSGST, bookingGrandTotal, bookingBalance, travelDays, inWords } from "../../redux/stores/bookingStore";
import { nextId } from "../../components/DataPage";
import { isoDay } from "../../utils/helpers";
import { toMobile } from "../../common/validation";
import { BOOKING_STATUS } from "./BookingsPages";
import "../../assets/styles/booking.css";

const VEHICLES = ["TS 09 UA 1234", "TS 08 UB 4521", "AP 28 TC 7788", "TS 10 UC 3344", "TS 07 UD 9012", "TS 09 UE 5566", "AP 09 TF 2210"];
const SEATS = ["4 Seater", "6 Seater", "7 Seater", "12 Seater", "17 Seater", "22 Seater", "24 Seater", "45 Seater"];
const TERMS = `Per day, a minimum of 300 km is chargeable.
The Package is inclusive of vehicle & fuel charges.
For operations exceeding 12 hours per day, additional driver batta shall be applicable.
GST @ 18% extra, if applicable.
Toll, parking and state border taxes (if any) will be billed at actuals.
Extra kilometre and extra hour charges will be applicable as per the above rates.
The vehicle will be provided only after 50 % payment as per agreed terms.
Cancellation as per company policy (48 hrs before - 50%, same day - 100%).`;
const MONEY = ["amount", "extraKmCharges", "extraHourCharges", "driverBatta", "tollCharges", "parkingCharges", "borderTax", "discount", "advance", "paid"];
const rs = (v) => "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function BookingForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const rows = useStore(bookingStore);
  const packages = useStore(packageStore);
  const clients = useAppSelector((s) => (s as any).company.items);
  const drivers = useDrivers().filter((d) => d.status !== "Inactive").map((d) => d.name);
  const old = rows.find((r) => r.id === id);

  const [f, setF] = useState<any>(() => {
    const n = Math.max(1020, ...rows.map((r) => Number(String(r.id).replace(/\D/g, "")) || 0)) + 1;
    const base = old || { invoiceNo: `DT-PI-${n}`, invoiceDate: isoDay(0), status: "Confirmed" };
    return {
      billMode: "existing", terms: TERMS, ...base,
      vehicles: base.vehicles || [{ date: base.date || "", seats: base.seatingCapacity || "", vehicle: base.vehicle || "", driver: base.driver || "" }],
    };
  });
  const [errors, setErrors] = useState<any>({});
  const [newPack, setNewPack] = useState("");
  useEffect(() => { dispatch(getAllCompanies()); }, [dispatch]);

  if (id && !old) return <div className="zpage"><p>Booking not found.</p><button className="zbtn" onClick={() => nav("/bookings")}>Back to Bookings</button></div>;

  const set = (patch) => { setF((p) => ({ ...p, ...patch })); setErrors({}); };
  const setVehicle = (i, patch) => set({ vehicles: f.vehicles.map((v, x) => (x === i ? { ...v, ...patch } : v)) });
  const pickClient = (name) => {
    const c = clients.find((x) => x.name === name);
    set({ customer: name, customerAddress: c?.address || "", customerGst: c?.gstNumber || "", customerPhone: toMobile(c?.contactNumber || ""), customerEmail: c?.email || "" });
  };
  const addPackage = () => {
    const name = newPack.trim();
    if (!name) return;
    const found = packages.find((p) => p.toLowerCase() === name.toLowerCase());
    if (!found) packageStore.set([...packages, name]);
    set({ packageType: found || name });
    setNewPack("");
  };

  const field = (label, key, control, required = false) => (
    <div className="zf">
      <label htmlFor={`b_${key}`}>{label}{required && <span className="zreq">*</span>}</label>
      {control}
      {errors[key] && <small className="zerr" role="alert">{errors[key]}</small>}
    </div>
  );
  const text = (label, key, opts: any = {}) => field(label, key,
    <input id={`b_${key}`} type={opts.type || "text"} min={opts.type === "number" ? 0 : undefined} placeholder={opts.placeholder} value={f[key] ?? ""}
      onChange={(e) => set({ [key]: key === "customerPhone" ? toMobile(e.target.value) : e.target.value })} />, opts.required);
  const money = (label, key, required = false) => text(label, key, { type: "number", required });
  const select = (label, key, options) => field(label, key,
    <SearchSelect id={`b_${key}`} value={f[key]} options={options} placeholder={`Select ${label.toLowerCase()}`} onChange={(v) => set({ [key]: v })} />);
  const date = (label, key, required = false) => field(label, key, <DateField id={`b_${key}`} value={f[key]} onChange={(v) => set({ [key]: v })} />, required);
  const time = (label, key) => field(label, key, <TimeField id={`b_${key}`} value={f[key]} onChange={(v) => set({ [key]: v })} />);

  const save = (e) => {
    e.preventDefault();
    const err: any = {};
    [["customer", "Bill to name"], ["from", "From location"], ["to", "To location"], ["date", "Start date"], ["amount", "Package amount"]]
      .forEach(([k, l]) => { if (!String(f[k] ?? "").trim()) err[k] = `${l} is required`; });
    MONEY.forEach((k) => { if (Number(f[k] || 0) < 0) err[k] = "Must be 0 or more"; });
    if (f.customerPhone && f.customerPhone.length !== 10) err.customerPhone = "Enter a valid 10 digit number";
    if (f.endDate && f.endDate < f.date) err.endDate = "End date cannot be before start date";
    if (f.endDate === f.date && f.startTime && f.endTime && f.endTime <= f.startTime) err.endTime = "End time must be after start time";
    if (bookingBalance(f) < 0) err.paid = "Discount, advance and paid cannot exceed grand total";
    setErrors(err);
    const first = Object.keys(err)[0];
    if (first) { document.getElementById(`b_${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }

    const v = f.vehicles[0];
    const bookingId = old?.id || nextId(rows, "BK");
    const row = { ...f, id: bookingId, duration: travelDays(f), vehicle: v.vehicle, driver: v.driver, seatingCapacity: f.seatingCapacity };
    bookingStore.set(old ? rows.map((r) => (r.id === old.id ? row : r)) : [row, ...rows]);
    nav(`/bookings/${bookingId}`, { state: { toast: old ? "Booking updated successfully" : "Booking added successfully" } });
  };

  return (
    <form className="zpage bk" onSubmit={save} noValidate>
      <div className="zhead">
        <p>{old ? `Edit booking ${old.id}` : "New booking"}. Empty fields print as NIL on the invoice.</p>
        <button type="button" className="zbtn ghost" onClick={() => nav("/bookings")}><ArrowLeft size={15} /> Back to Bookings</button>
      </div>

      <section className="zcard"><h3>Invoice</h3><div className="bk-grid">
        {text("Proforma Invoice No.", "invoiceNo")}
        {date("Date of Invoice", "invoiceDate")}
      </div></section>

      <section className="zcard"><h3>Bill To</h3>
        <div className="bk-seg">
          {[["existing", "Existing client"], ["manual", "Manual entry"]].map(([k, l]) => (
            <button type="button" key={k} className={f.billMode === k ? "on" : ""} onClick={() => set({ billMode: k })}>{l}</button>
          ))}
        </div>
        <div className="bk-grid">
          {f.billMode === "existing"
            ? field("Client", "customer", <SearchSelect id="b_customer" value={f.customer} options={clients.map((c) => c.name)} placeholder="Search client" onChange={pickClient} />, true)
            : text("Company / Customer Name", "customer", { required: true })}
          {text("Address", "customerAddress")}
          {text("GST Number", "customerGst")}
          {text("Contact Number", "customerPhone", { type: "tel" })}
          {text("Email", "customerEmail", { type: "email" })}
        </div>
      </section>

      <section className="zcard"><h3>Travel Duration</h3>
        <div className="bk-grid">
          <div className="bk-pair">{date("Start Date", "date", true)}{time("Start Time", "startTime")}</div>
          <div className="bk-pair">{date("End Date", "endDate")}{time("End Time", "endTime")}</div>
        </div>
        {travelDays(f) && <p className="bk-note">Booking duration: <b>{travelDays(f)}</b></p>}
      </section>

      <section className="zcard"><h3>Package Details</h3><div className="bk-grid">
        {text("From Location", "from", { required: true })}
        {text("To Location", "to", { required: true })}
        {select("Seating Capacity", "seatingCapacity", SEATS)}
        {select("Operation Mode", "operationMode", ["AC", "Non - AC"])}
        {select("Package Type", "packageType", packages)}
        <div className="zf"><label htmlFor="b_newpack">Add a new package</label>
          <div className="bk-add">
            <input id="b_newpack" placeholder="e.g. 24 hrs 300 kms" value={newPack} onChange={(e) => setNewPack(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addPackage(); } }} />
            <button type="button" className="zbtn" onClick={addPackage}><Plus size={14} /> Add</button>
          </div>
        </div>
        {money("Package Amount (₹)", "amount", true)}
        {money("Extra Km Charges (₹)", "extraKmCharges")}
        {money("Extra Hr Charges (₹)", "extraHourCharges")}
        {money("Driver Batta (₹)", "driverBatta")}
      </div><p className="bk-note">Package total: <b>{rs(packageTotal(f))}</b></p></section>

      <section className="zcard"><h3>Vehicle Details</h3>
        {f.vehicles.map((v, i) => (
          <div className="bk-veh" key={i}>
            <div className="zf"><label>Travel Date / DOJ</label><DateField value={v.date} onChange={(x) => setVehicle(i, { date: x })} /></div>
            {[["Seating Capacity", "seats", SEATS], ["Vehicle No", "vehicle", VEHICLES], ["Assigned Driver", "driver", drivers]].map(([l, k, o]: any) => (
              <div className="zf" key={k}><label>{l}</label><SearchSelect value={v[k]} options={o} placeholder={`Select`} onChange={(x) => setVehicle(i, { [k]: x })} /></div>
            ))}
            <button type="button" className="bk-del" aria-label="Remove vehicle" disabled={f.vehicles.length === 1} onClick={() => set({ vehicles: f.vehicles.filter((_, x) => x !== i) })}><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" className="zbtn ghost" onClick={() => set({ vehicles: [...f.vehicles, {}] })}><Plus size={14} /> Add vehicle</button>
      </section>

      <section className="zcard"><h3>Additional Charges</h3><div className="bk-grid">
        {money("Toll Charges, actuals (₹)", "tollCharges")}
        {money("Parking Charges, actuals (₹)", "parkingCharges")}
        {text("Border Tax State", "borderState", { placeholder: "e.g. Andhra Pradesh" })}
        {money("Border Tax (₹)", "borderTax")}
      </div>
        <dl className="bk-sum">
          <dt>Sub Total</dt><dd>{rs(bookingSubTotal(f))}</dd>
          <dt>CGST @ 9%</dt><dd>{rs(bookingCGST(f))}</dd>
          <dt>SGST @ 9%</dt><dd>{rs(bookingSGST(f))}</dd>
          <dt className="g">Grand Total</dt><dd className="g">{rs(bookingGrandTotal(f))}</dd>
        </dl>
        <p className="bk-note">{inWords(bookingGrandTotal(f))}</p>
      </section>

      <section className="zcard"><h3>Payment and Status</h3><div className="bk-grid">
        {money("Discount (₹)", "discount")}
        {money("Advance (₹)", "advance")}
        {money("Paid Amount (₹)", "paid")}
        {select("Booking Status", "status", BOOKING_STATUS)}
        {text("Booking Description", "notes")}
      </div><p className="bk-note">Balance: <b>{rs(bookingBalance(f))}</b></p></section>

      <section className="zcard"><h3>Terms &amp; Conditions</h3>
        <div className="zf"><textarea aria-label="Terms and conditions, one per line" rows={9} value={f.terms} onChange={(e) => set({ terms: e.target.value })} /></div>
      </section>

      <div className="bk-actions">
        <button type="button" className="zbtn ghost" onClick={() => nav("/bookings")}>Cancel</button>
        <button type="submit" className="zbtn">{old ? "Update Booking" : "Add Booking"}</button>
      </div>
    </form>
  );
}
