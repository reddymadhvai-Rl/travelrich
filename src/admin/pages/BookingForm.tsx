import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import DateField from "../../components/DateField";
import TimeField from "../../components/TimeField";
import SearchSelect from "../../components/Select";
import { toast } from "../../components/Toast";
import { useDrivers } from "../../redux/stores/useDrivers";
import { useBooking } from "../../redux/stores/useBooking";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getAllCompanies } from "../../redux/slices/companySlice";
import { getAllVehicles } from "../../redux/slices/vehicleSlice";
import { createBooking, updateBooking } from "../../redux/slices/bookingSlice";
import { OPERATION_MODES } from "../../redux/api/bookingApi";
import { TERMS, packageTotal, bookingSubTotal, bookingCGST, bookingSGST, bookingGrandTotal, bookingBalance, travelDays, inWords } from "../../redux/stores/bookingStore";
import { isoDay, localToday } from "../../utils/helpers";
import { toMobile, vOptEmail } from "../../common/validation";
import { toOptions } from "../../utils/options";
import "../../assets/styles/booking.css";
import PageLoader from "../../components/Loader";

const MONEY = ["amount", "extraKmCharges", "extraHourCharges", "driverBatta", "tollCharges", "parkingCharges", "borderTax", "discount", "advance"];
const rs = (v) => "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });

/* edit: wait for the record (getById) before the form is shown */
export default function BookingForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const { booking, loading, error } = useBooking(id);
  if (id && loading) return <PageLoader label="Loading booking…" />;
  if (id && !booking) return <div className="zpage"><p>{error || "Booking not found."}</p><button className="zbtn" onClick={() => nav("/bookings")}>Back to Bookings</button></div>;
  return <Editor key={id || "new"} old={booking} />;
}

function Editor({ old }: any) {
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const clients = useAppSelector((s) => s.companies.items);
  const fleet = useAppSelector((s) => s.vehicles.items);
  const saving = useAppSelector((s) => s.bookings.saving);
  const allDrivers = useDrivers();
  const packageRows = useMasterRows("packageTypes");
  const seatingRows = useMasterRows("seatingCapacity");
  const statusRows = useMasterRows("bookingStatus");

  /* if getById sends no status but the list does, keep the list value */
  const listRow = useAppSelector((s) => s.bookings.items.find((b) => String(b.id) === String(old?.id)));
  const [f, setF] = useState<any>(() => (old
    ? { ...old, status: !old.hasStatus && listRow?.hasStatus ? listRow.status : old.status }
    : { billMode: "existing", invoiceDate: isoDay(0), vehicles: [{}], status: "Active" }));
  const [errors, setErrors] = useState<any>({});
  useEffect(() => { dispatch(getAllCompanies()); dispatch(getAllVehicles()); }, [dispatch]);
  /* new bookings start as "Confirmed" */
  useEffect(() => {
    const confirmed = statusRows.find((s) => s.name === "Confirmed");
    if (!old && confirmed) setF((p) => (p.bookingStatusId ? p : { ...p, bookingStatusId: confirmed.id }));
  }, [old, statusRows.length]); // eslint-disable-line

  /* dropdowns show names and keep ids */
  const companyOpts = toOptions(clients, (c) => c.id, (c) => c.name);
  const packageOpts = toOptions(packageRows, (p) => p.id, (p) => p.name);
  const seatingOpts = toOptions(seatingRows, (s) => s.id, (s) => s.name);
  const statusOpts = toOptions(statusRows, (s) => s.id, (s) => s.name);
  const vehicleOpts = toOptions(fleet.filter((v) => v.status !== "Inactive"), (v) => v.id, (v) => v.regNo);
  /* driverId = login id (authId), as in Challans */
  const driverOpts = toOptions(allDrivers.filter((d) => d.status !== "Inactive"), (d) => d.authId, (d) => d.name);
  const company = clients.find((c) => String(c.id) === String(f.companyId));

  /* clear only the messages of the fields being changed */
  const set = (patch) => {
    setF((p) => ({ ...p, ...patch }));
    setErrors((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !(k in patch) && !("vehicles" in patch && /^v\d+_/.test(k)))));
  };
  const setVehicle = (i, patch) => set({ vehicles: f.vehicles.map((v, x) => (x === i ? { ...v, ...patch } : v)) });
  /* past days are not offered for travel; a date already saved on the booking stays selectable */
  const fromToday = (saved) => (saved && saved < localToday() ? saved : localToday());
  const field = (label, key, control, required = false) => (
    <div className={`zf ${errors[key] ? "vf-err" : ""}`}>
      <label htmlFor={`b_${key}`}>{label}{required && <span className="zreq">*</span>}</label>
      {control}
      {errors[key] && <small className="zerr" role="alert">{errors[key]}</small>}
    </div>
  );
  const text = (label, key, opts: any = {}) => field(label, key,
    <input id={`b_${key}`} type={opts.type || "text"} min={opts.type === "number" ? 0 : undefined} placeholder={opts.placeholder || `Enter ${label.replace(/\s*\(.*?\)/g, "").toLowerCase()}`} value={f[key] ?? ""}
      onChange={(e) => set({ [key]: key === "customerPhone" ? toMobile(e.target.value) : e.target.value })} />, opts.required);
  const money = (label, key, required = false) => text(label, key, { type: "number", required });
  const select = (label, key, options, required = false) => field(label, key,
    <SearchSelect id={`b_${key}`} value={f[key]} options={options} placeholder={`Select ${label.toLowerCase()}`} onChange={(v) => set({ [key]: v })} />, required);
  const date = (label, key, required = false, limits: any = {}) => field(label, key, <DateField id={`b_${key}`} value={f[key]} {...limits} onChange={(v) => set({ [key]: v })} />, required);
  const time = (label, key, required = false) => field(label, key, <TimeField id={`b_${key}`} value={f[key]} onChange={(v) => set({ [key]: v })} />, required);

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    const err: any = {};
    /* mandatory fields, in the order they appear on the page */
    const need = (key, label, value) => { if (!String(value ?? "").trim()) err[key] = `${label} is required`; };
    const billTo = f.billMode === "existing"
      ? [["companyId", "Client"]]
      : [["customer", "Bill to name"], ["customerAddress", "Address"], ["customerPhone", "Contact number"]];
    [["invoiceDate", "Date of invoice"], ...billTo, ["date", "Start date"], ["startTime", "Start time"], ["endDate", "End date"],
      ["from", "From location"], ["to", "To location"], ["seatingCapacityId", "Seating capacity"], ["operationMode", "Operation mode"],
      ["packageTypeId", "Package type"], ["amount", "Package amount"], ["bookingStatusId", "Booking status"]].forEach(([k, l]) => need(k, l, f[k]));
    f.vehicles.forEach((v, i) => {
      need(`v${i}_date`, "Travel date", v.date);
      need(`v${i}_vehicle`, "Vehicle number", v.vehicleId);
      need(`v${i}_driver`, "Assigned driver", v.driverId);
    });
    if (f.billMode === "manual" && vOptEmail(f.customerEmail)) err.customerEmail = vOptEmail(f.customerEmail);
    MONEY.forEach((k) => { if (Number(f[k] || 0) < 0) err[k] = "Must be 0 or more"; });
    if (f.billMode === "manual" && f.customerPhone && f.customerPhone.length !== 10) err.customerPhone = "Enter a valid 10 digit number";
    if (f.endDate && f.endDate < f.date) err.endDate = "End date cannot be before start date";
    if (f.endDate === f.date && f.startTime && f.endTime && f.endTime <= f.startTime) err.endTime = "End time must be after start time";
    if (bookingBalance(f) < 0) err.advance = "Discount and advance cannot exceed grand total";
    setErrors(err);
    const first = Object.keys(err)[0];
    if (first) { document.getElementById(`b_${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }

    try {
      const res: any = await dispatch(old ? updateBooking({ id: old.id, form: f }) : createBooking(f)).unwrap();
      nav("/bookings", { state: { toast: res?.message || (old ? "Booking updated successfully" : "Booking added successfully") } });
    } catch (e: any) {
      toast.error(typeof e === "string" ? e : "Could not save booking");
    }
  };

  const pickId = (label, key, o, required = false) => field(label, key,
    <SearchSelect id={`b_${key}`} value={o.labelOf(f[key], old?.[`${key}Label`])} options={o.labels} placeholder={`Select ${label.toLowerCase()}`} onChange={(x) => set({ [key]: o.idOf(x) })} />, required);

  return (
    <form className="zpage bk" onSubmit={save} noValidate>
      <div className="zhead">
        <p>{old ? `Edit booking ${old.invoiceNo}` : "New booking"}. Empty fields print as NIL on the invoice.</p>
        <button type="button" className="zbtn ghost" onClick={() => nav("/bookings")}><ArrowLeft size={15} /> Back to Bookings</button>
      </div>

      <section className="zcard"><h3>Invoice</h3><div className="bk-grid">
        {field("Proforma Invoice No.", "invoiceNo", <input id="b_invoiceNo" className="zro" readOnly value={f.invoiceNo || "Generated on save"} />)}
        {date("Date of Invoice", "invoiceDate", true, { max: localToday() })}
      </div></section>

      <section className="zcard"><h3>Bill To</h3>
        <div className="bk-seg">
          {[["existing", "Existing client"], ["manual", "Manual entry"]].map(([k, l]) => (
            <button type="button" key={k} className={f.billMode === k ? "on" : ""} onClick={() => set({ billMode: k })}>{l}</button>
          ))}
        </div>
        <div className="bk-grid">
          {f.billMode === "existing" ? (
            <>
              {pickId("Client", "companyId", companyOpts, true)}
              {[["Address", company?.address], ["GST Number", company?.gstNumber], ["Contact Number", company?.contactNumber], ["Email", company?.email]].map(([l, v]: any) => (
                <div className="zf" key={l}><label>{l}</label><input className="zro" readOnly value={v || ""} /></div>
              ))}
            </>
          ) : (
            <>
              {text("Company / Customer Name", "customer", { required: true })}
              {text("Address", "customerAddress", { required: true })}
              {text("GST Number", "customerGst")}
              {text("Contact Number", "customerPhone", { type: "tel", required: true })}
              {text("Email", "customerEmail", { type: "email" })}
            </>
          )}
        </div>
      </section>

      <section className="zcard"><h3>Travel Duration</h3>
        <div className="bk-grid">
          <div className="bk-pair">{date("Start Date", "date", true, { min: fromToday(old?.date) })}{time("Start Time", "startTime", true)}</div>
          <div className="bk-pair">{date("End Date", "endDate", true, { min: f.date || fromToday(old?.endDate) })}{time("End Time", "endTime")}</div>
        </div>
        {travelDays(f) && <p className="bk-note">Booking duration: <b>{travelDays(f)}</b></p>}
      </section>

      <section className="zcard"><h3>Package Details</h3><div className="bk-grid">
        {text("From Location", "from", { required: true })}
        {text("To Location", "to", { required: true })}
        <div>{pickId("Seating Capacity", "seatingCapacityId", seatingOpts, true)}<Link className="bk-link" to="/master/seating-capacity">Manage seating capacity</Link></div>
        {select("Operation Mode", "operationMode", OPERATION_MODES, true)}
        <div>{pickId("Package Type", "packageTypeId", packageOpts, true)}<Link className="bk-link" to="/master/packages">Manage packages</Link></div>
        {money("Package Amount (₹)", "amount", true)}
        {money("Extra Km Charges (₹ per km)", "extraKmCharges")}
        {money("Extra Hr Charges (₹ per hr)", "extraHourCharges")}
        {money("Driver Batta (₹)", "driverBatta")}
      </div><p className="bk-note">Package total: <b>{rs(packageTotal(f))}</b></p></section>

      <section className="zcard"><h3>Vehicle Details</h3>
        {f.vehicles.map((v, i) => (
          <div className="bk-veh" key={i}>
            {field("Travel Date / DOJ", `v${i}_date`, <DateField id={`b_v${i}_date`} value={v.date} min={fromToday(old?.vehicles?.[i]?.date)} onChange={(x) => setVehicle(i, { date: x })} />, true)}
            <div className="zf"><label>Seating Capacity</label><input className="zro" readOnly value={fleet.find((x) => String(x.id) === String(v.vehicleId))?.seats ?? ""} /></div>
            {[["Vehicle No", "vehicle", vehicleOpts], ["Assigned Driver", "driver", driverOpts]].map(([l, k, o]: any) => (
              <div key={k}>{field(l, `v${i}_${k}`, <SearchSelect id={`b_v${i}_${k}`} value={o.labelOf(v[`${k}Id`], v[k])} options={o.labels} placeholder={`Select ${l.toLowerCase()}`} onChange={(x) => setVehicle(i, { [`${k}Id`]: o.idOf(x), [k]: x })} />, true)}</div>
            ))}
            <button type="button" className="bk-del" aria-label="Remove vehicle" disabled={f.vehicles.length === 1} onClick={() => set({ vehicles: f.vehicles.filter((_, x) => x !== i) })}><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" className="zbtn ghost" onClick={() => set({ vehicles: [...f.vehicles, { date: f.date || "" }] })}><Plus size={14} /> Add vehicle</button>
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
        {money("Advance Amount Paid (₹)", "advance")}
        {date("Advance Paid Date", "advanceDate", false, { max: localToday() })}
        {field("Balance To Be Paid (₹)", "balance", <input id="b_balance" className="zro" readOnly value={rs(bookingBalance(f))} />)}
        {pickId("Booking Status", "bookingStatusId", statusOpts, true)}
        {field("Status", "status", (
          <select id="b_status" value={f.status} onChange={(e) => set({ status: e.target.value })}>
            <option value="Active">Active</option>
            <option value="Inactive">In-active</option>
          </select>
        ))}
        {text("Booking Description", "notes")}
      </div></section>

      <section className="zcard"><h3>Terms &amp; Conditions</h3>
        <ol className="bk-terms">{TERMS.map((t) => <li key={t}>{t}</li>)}</ol>
      </section>

      <div className="bk-actions">
        <button type="button" className="zbtn ghost" onClick={() => nav("/bookings")}>Cancel</button>
        <button type="submit" className="zbtn" disabled={saving}>{saving ? "Saving…" : old ? "Update Booking" : "Add Booking"}</button>
      </div>
    </form>
  );
}
