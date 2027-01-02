import { ShieldCheck, Route, BellRing, MapPin, Car, Receipt } from "lucide-react";
import RoadScene from "./RoadScene";
import logo from "../assets/images/travel-rich-logo.png";

/* Shared two-column shell for Login and Forgot Password */
export default function AuthLayout({ children, variant = "admin" }: any) {
  const company = variant === "company";
  return (
    <div className={`login-wrap ${company ? "login-company" : ""}`}>
      <section className="login-hero">
        <div className="login-logo"><img src={logo} alt="Travel Rich" /></div>
        {company ? (<>
          <h1>Your company fleet,<br />live on one map.</h1>
          <p>See every vehicle assigned to your company, where it is right now and who is driving it.</p>
          <ul>
            <li><Car size={18} /> Vehicles assigned to your company</li>
            <li><MapPin size={18} /> Live tracking of all your vehicles</li>
            <li><ShieldCheck size={18} /> Secure company access</li>
          </ul>
        </>) : (<>
          <h1>Manage your travel fleet,<br />drivers & bookings in one place.</h1>
          <p>Track vehicles live, get document expiry alerts and keep daily attendance and breakdowns under control.</p>
          <ul>
            <li><Route size={18} /> Live vehicle trips & bookings</li>
            <li><BellRing size={18} /> Insurance, fitness & permit alerts</li>
            <li><ShieldCheck size={18} /> Secure admin access</li>
          </ul>
        </>)}
        <RoadScene />
      </section>
      <section className="login-form-side">{children}</section>
    </div>
  );
}
