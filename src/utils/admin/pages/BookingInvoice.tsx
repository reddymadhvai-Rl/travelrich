import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Printer } from "lucide-react";
import { useStore } from "../../redux/stores/masterStore";
import { bookingStore, packageTotal, bookingSubTotal, bookingCGST, bookingSGST, bookingGrandTotal, travelPeriod, showDate, inWords } from "../../redux/stores/bookingStore";
import logo from "../../assets/images/dinesh-logo.png";
import "../../assets/styles/booking.css";

/* rule: any empty field prints as NIL */
const nil = (v) => (v === undefined || v === null || String(v).trim() === "" ? "NIL" : v);
const amt = (v) => (v === undefined || v === "" ? "NIL" : Number(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

export default function BookingInvoice() {
  const { id } = useParams();
  const nav = useNavigate();
  const r = useStore(bookingStore).find((x) => x.id === id);
  if (!r) return <div className="zpage"><p>Booking not found.</p><button className="zbtn" onClick={() => nav("/bookings")}>Back to Bookings</button></div>;
  const vehicles = r.vehicles || [{ date: r.date, seats: r.seatingCapacity, vehicle: r.vehicle, driver: r.driver }];
  const terms = String(r.terms || "").split("\n").filter((t) => t.trim());
  const table = (heads, rows, cls = "") => (
    <div className="pi-scroll"><table className={cls}>
      <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((c, x) => <td key={x}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  );

  return (
    <div className="zpage">
      <div className="pi-bar">
        <button className="zbtn ghost" onClick={() => nav("/bookings")}><ArrowLeft size={15} /> Back</button>
        <button className="zbtn ghost" onClick={() => nav(`/bookings/${r.id}/edit`)}><Pencil size={15} /> Edit</button>
        <button className="zbtn" onClick={() => window.print()}><Printer size={15} /> Print / Save PDF</button>
      </div>
      <div className="pi">
        <header>
          <div><img src={logo} alt="Dinesh Travels logo" /><h1>DINESH TRAVELS</h1><b>YOUR SAFETY, OUR RESPONSIBILITY</b></div>
          <address><b>Dinesh Travels</b><br />Plot No. 92, H No 4-9-922/1,<br />Lecturers Colony,<br />Near HDFC Bank, Hayathnagar,<br />Hyderabad - 501505<br />Telangana, India.<br />Email: booking@dineshtravels.com<br />Contact No: 9912345729</address>
        </header>
        <h2>PROFORMA INVOICE</h2>
        <div className="pi-info">
          <p><b>Proforma Invoice No. :</b> {nil(r.invoiceNo)}<br /><b>Date of Invoice :</b> {nil(showDate(r.invoiceDate))}<br /><b>Travel / Booking Duration :</b> {nil(travelPeriod(r))}{r.duration && ` (${r.duration})`}</p>
          <p><b>Bill To</b><br />{nil(r.customer)}<br />{nil(r.customerAddress)}<br />GST: {nil(r.customerGst)}<br />Contact No: {nil(r.customerPhone)}</p>
        </div>
        <h3>Package Details</h3>
        {table(["Location (From & To)", "Seating Capacity", "Operation Mode", "Package Type", "Package Amount", "Extra Km Charges", "Extra Hr Charges", "Driver Batta", "Total Amount"],
          [[`${nil(r.from)} to ${nil(r.to)}`, nil(r.seatingCapacity), nil(r.operationMode), nil(r.packageType), amt(r.amount), amt(r.extraKmCharges), amt(r.extraHourCharges), amt(r.driverBatta), amt(packageTotal(r))]])}
        <h3>Vehicle Details</h3>
        {table(["S. No", "Travel Date / DOJ", "Seating Capacity", "Vehicle No", "Assigned Driver"],
          vehicles.map((v, i) => [i + 1, nil(showDate(v.date)), nil(v.seats), nil(v.vehicle), nil(v.driver)]))}
        <h3>Additional Charges</h3>
        {table(["Description", "Amount (Rs.)"], [["Toll Charges (Actuals)", amt(r.tollCharges)], ["Parking Charges (Actuals)", amt(r.parkingCharges)], [`${r.borderState || "NIL"} Border Tax`, amt(r.borderTax)]], "half")}
        {table(["Sub Total", amt(bookingSubTotal(r))], [["CGST @ 9%", amt(bookingCGST(r))], ["SGST @ 9%", amt(bookingSGST(r))], [<b>Grand Total</b>, <b>Rs. {amt(bookingGrandTotal(r))}</b>]], "small")}
        <h3>Amount in Words</h3>
        <div className="pi-words">{inWords(bookingGrandTotal(r))}</div>
        <h3>Terms &amp; Conditions</h3>
        {terms.length ? <ol>{terms.map((t, i) => <li key={i}>{t}</li>)}</ol> : <p>NIL</p>}
        <p className="pi-sign">Dinesh Travels</p>
        <footer>SEDANS • SUVs • INNOVA • URBANIA • TEMPO TRAVELLER • 12–50 SEATER HITECH BUSES<br />AC &amp; NON-AC | PAN-INDIA TRANSPORTATION SERVICES</footer>
      </div>
    </div>
  );
}
