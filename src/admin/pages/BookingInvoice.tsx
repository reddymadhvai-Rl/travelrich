import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getAllCompanies } from "../../redux/slices/companySlice";
import { getAllVehicles } from "../../redux/slices/vehicleSlice";
import { useBooking } from "../../redux/stores/useBooking";
import { packageTotal, bookingSubTotal, bookingCGST, bookingSGST, bookingGrandTotal, travelPeriod, travelDays, showDate, TERMS } from "../../redux/stores/bookingStore";
import PageLoader from "../../components/Loader";

const show = (v) => (v === undefined || v === null || String(v).trim() === "" ? "N/A" : v);
const money = (v) => (v === undefined || v === null || v === "" ? "N/A" : "₹" + Number(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

const CSS = `
.bv{display:grid;gap:16px}
.bv-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.bv-card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px}
.bv-card h3{margin:0 0 14px;font-size:15px;font-weight:600}
.bv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px;margin:0}
.bv-grid dt{font-size:12px;font-weight:400;color:#6b7280}
.bv-grid dd{margin:2px 0 0;font-weight:500;overflow-wrap:anywhere}
.bv-scroll{overflow-x:auto}
.bv table{width:100%;border-collapse:collapse}
.bv th,.bv td{padding:10px;text-align:left;border-bottom:1px solid #eef0f3;white-space:nowrap}
.bv th{font-size:12px;font-weight:500;color:#6b7280}
.bv-sum{max-width:380px;margin-left:auto;width:100%}
.bv-sum div{display:flex;justify-content:space-between;padding:6px 0}
.bv-sum .total{border-top:1px solid #e5e7eb;margin-top:6px;font-size:17px;font-weight:700}
.bv ol{margin:0;padding-left:18px}
`;

const Card = ({ title, children }: any) => (
  <section className="bv-card"><h3>{title}</h3>{children}</section>
);
const Details = ({ items }: { items: any[][] }) => (
  <dl className="bv-grid">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
);

export default function BookingView() {
  const { id } = useParams();
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const { booking: r, loading, error } = useBooking(id);
  const companies = useAppSelector((s) => s.companies.items);
  const fleet = useAppSelector((s) => s.vehicles.items);
  useEffect(() => { dispatch(getAllCompanies()); dispatch(getAllVehicles()); }, [dispatch]);

  if (loading) return <PageLoader label="Loading booking…" />;
  if (!r) return <div className="zpage"><p>{error || "Booking not found."}</p><button className="zbtn" onClick={() => nav("/bookings")}>Back to Bookings</button></div>;

  /* for an existing client the API returns only the name - the rest comes from the company record */
  const co: any = r.billMode === "existing" ? companies.find((c) => String(c.id) === String(r.companyId)) : null;
  const seatsOf = (v) => fleet.find((x) => String(x.id) === String(v.vehicleId))?.seats;
  const duration = travelPeriod(r);
  const days = travelDays(r);

  return (
    <div className="zpage bv">
      <style>{CSS}</style>
      <div className="bv-bar">
        <button className="zbtn ghost" onClick={() => nav("/bookings")}><ArrowLeft size={15} /> Back</button>
        <button className="zbtn" onClick={() => nav(`/bookings/${r.id}/edit`)}><Pencil size={15} /> Edit booking</button>
      </div>

      <Card title="Booking details">
        <Details items={[
          ["Invoice No.", show(r.invoiceNo)],
          ["Invoice Date", show(showDate(r.invoiceDate))],
          ["Travel Duration", duration ? `${duration}${days ? ` (${days})` : ""}` : "N/A"],
          ["From", show(r.from)],
          ["To", show(r.to)],
        ]} />
      </Card>

      <Card title="Customer">
        <Details items={[
          ["Name", show(r.customer)],
          ["Contact No.", show(r.customerPhone || co?.contactNumber)],
          ["GST", show(r.customerGst || co?.gstNumber)],
          ["Address", show(r.customerAddress || co?.address)],
        ]} />
      </Card>

      <Card title="Package">
        <Details items={[
          ["Seating Capacity", show(r.seatingCapacity)],
          ["Operation Mode", show(r.operationMode)],
          ["Package Type", show(r.packageType)],
          ["Package Amount", money(r.amount)],
          ["Extra Km Charges", money(r.extraKmCharges)],
          ["Extra Hr Charges", money(r.extraHourCharges)],
          ["Driver Batta", money(r.driverBatta)],
          ["Package Total", money(packageTotal(r))],
        ]} />
      </Card>

      <Card title="Vehicles and drivers">
        <div className="bv-scroll">
          <table>
            <thead><tr><th>Travel Date</th><th>Vehicle No.</th><th>Seating</th><th>Driver</th></tr></thead>
            <tbody>
              {(r.vehicles || []).map((v, i) => (
                <tr key={i}><td>{show(showDate(v.date))}</td><td>{show(v.vehicle)}</td><td>{show(seatsOf(v))}</td><td>{show(v.driver)}</td></tr>
              ))}
              {!r.vehicles?.length && <tr><td colSpan={4}>No vehicles assigned</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Charges">
        <div className="bv-sum">
          {[
            ["Toll Charges", money(r.tollCharges)],
            ["Parking Charges", money(r.parkingCharges)],
            [r.borderState ? `${r.borderState} Border Tax` : "Border Tax", money(r.borderTax)],
            ["Sub Total", money(r.subTotal ?? bookingSubTotal(r))],
            ["CGST @ 9%", money(r.cgstAmount ?? bookingCGST(r))],
            ["SGST @ 9%", money(r.sgstAmount ?? bookingSGST(r))],
          ].map(([label, value]) => <div key={label}><span>{label}</span><span>{value}</span></div>)}
          <div className="total"><span>Grand Total</span><span>{money(r.grandTotal ?? bookingGrandTotal(r))}</span></div>
        </div>
      </Card>

      <Card title="Terms and conditions">
        <ol>{(r.terms?.length ? r.terms : TERMS).map((t) => <li key={t}>{t}</li>)}</ol>
      </Card>
    </div>
  );
}
