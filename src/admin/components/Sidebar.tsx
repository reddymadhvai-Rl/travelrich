import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Car, CalendarCheck, Receipt, CreditCard, MapPin, Users, KeyRound, LogOut, Bell,
  ChevronDown, ShieldCheck, List, Plus, Tag, ClipboardCheck, UserCheck, CalendarDays,
  Building2, History, BellRing, CalendarPlus, ArrowDownToLine, UsersRound,
  IdCard, ReceiptText, ShoppingCart, FileWarning, FileText, FileSpreadsheet, MailWarning,
  Armchair, Percent, Database, Fuel, Layers, Factory, CalendarOff, LifeBuoy, MapPinned, Route as RouteIcon, Navigation, Heart, Droplet, Briefcase, Wallet, CalendarMinus
} from "lucide-react";
import { useVehicles, buildVehicleAlerts } from "../../redux/stores/vehicleStore";
import logo from "../../assets/images/travel-rich-logo.png";
// import { Label } from "recharts";
// import { icon } from "leaflet";

const manageAdd = (base: any, singular: string, addTo?: string) => [
  { label: `Add ${singular}`, to: addTo || base.to, icon: Plus, add: !addTo },
  { label: `Manage ${base.label}`, to: base.to, icon: List },
];

// sidebar structure: groups get a dropdown (Manage / Add); Users & others stay single links
export const menu: any[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  {
    label: "Master Data", icon: Database, children: [
      { label: "Packages", to: "/master/packages", icon: Layers },
      { label: "States", to: "/master/states", icon: MapPin },
      { label: "Branches", to: "/master/branches", icon: Building2 },
      { label: "Site Locations", to: "/master/site-locations", icon: MapPinned },
      { label: "Routes", to: "/master/routes", icon: RouteIcon },
      { label: "Vehicle Category", to: "/master/vehicle-categories", icon: Layers },
      { label: "Fuel Types", to: "/master/fuel-types", icon: Fuel },
      { label: "Seating Capacity", to: "/master/seating-capacity", icon: Armchair },
      { label: "Tax Statement", to: "/master/tax-statements", icon: Percent },
      { label: "Vehicle Make", to: "/master/vehicle-make", icon: Factory },
      { label: "Vehicle Model", to: "/master/vehicle-models", icon: Car },
      { label: "Response Types", to: "/master/response-types", icon: ClipboardCheck },
      { label: "Leave Types", to: "/master/leave-types", icon: CalendarOff },
      { label: "Support Titles", to: "/master/support-titles", icon: LifeBuoy },
      { label: "Marital Status", to: "/master/marital-statuses", icon: Heart },
      { label: "Blood Group", to: "/master/blood-groups", icon: Droplet },
      //{ label: "Company Types", to: "/master/company-types", icon: Briefcase },
      // { label: "License Types", to: "/master/license-types", icon: IdCard },
      //{ label: "Salary Types", to: "/master/salary-types", icon: Wallet },

    ],
  },
  {
    label: "Vehicles",
    icon: Car,
    children: [
      ...manageAdd({ label: "Vehicles", to: "/vehicles" }, "Vehicle", "/vehicles/new"),
      { label: "Vehicle Checklist", to: "/drivers/checklist", icon: ClipboardCheck },
    ],
  }, {
    label: "Employees", icon: IdCard, children: [...manageAdd({ label: "Profiles", to: "/profiles" }, "Profile", "/profiles/new"),
    { label: "Spare Drivers", to: "/drivers/spare", icon: UsersRound },
    { label: "Driver Assignments", to: "/drivers/assignments", icon: UsersRound },
    ]
  },
  { label: "Trips", icon: Navigation, children: manageAdd({ label: "Trips", to: "/trips" }, "Trip") },
  {
    label: "Expenses", icon: Receipt, children: [
      { label: "Expense Category", to: "/expense-categories", icon: Layers },
      { label: "Expense Sub Category", to: "/expense-sub-categories", icon: Tag },
      { label: "Expense Head", to: "/expense-heads", icon: Tag },
      { label: "Add Expense", to: "/expenses", icon: Plus, add: true },
      { label: "Manage Expenses", to: "/expenses", icon: List },
    ],
  },
  {
    label: "Challans",
    icon: FileWarning,
    children: [
      { label: "Challan Type", to: "/master/challan-type", icon: FileWarning },
      ...manageAdd({ label: "Challans", to: "/challans" }, "Challan")
    ]
  },
  {
    label: "Bookings",
    icon: CalendarCheck,
    children: [
      { label: "Add Booking", to: "/bookings/add", icon: CalendarPlus },
      { label: "Manage Bookings", to: "/bookings", icon: CalendarCheck },
    ],
  },
  { label: "Companies", icon: Building2, children: [...manageAdd({ label: "Companies", to: "/companies" }, "Company", "/companies/new")] },

  { to: "/leaves", label: "Leaves", icon: CalendarMinus }, { label: "Quotations", icon: FileText, children: manageAdd({ label: "Quotations", to: "/quotations" }, "Quotation", "/quotations/add") },
  {
    label: "Attendance", icon: ClipboardCheck, children: [
      // { label: "Add Attendance", to: "/attendance/add", icon: CalendarPlus },
      { label: "Today Attendance", to: "/attendance/today", icon: UserCheck },
      { label: "Month Attendance", to: "/attendance/month", icon: CalendarDays },
      { label: " Payroll Setup", to: "/attendance/payroll-setup", icon: List },
    ],
  },

  { label: "Invoices", icon: FileSpreadsheet, children: manageAdd({ label: "Invoices", to: "/invoices" }, "Invoice", "/invoices/add") },
  { label: "Payslips", icon: ReceiptText, children: manageAdd({ label: "Payslips", to: "/payslips" }, "Payslip", "/payslips/add") },
  { label: "Purchases", icon: ShoppingCart, children: manageAdd({ label: "Purchases", to: "/purchases" }, "Purchase") },
  {
    label: "Payments", icon: CreditCard, children: [
      ...manageAdd({ label: "Payments", to: "/payments" }, "Payment"),
      { label: "Advance Payments", to: "/payments/advance", icon: ArrowDownToLine },
      { label: "Payment History", to: "/payments/history", icon: History },
    ],
  },


  {
    label: "Email Alerts", icon: MailWarning, children: [
      { label: "Add Alert", to: "/email-alerts", icon: Plus, add: true },
      { label: "Manage Alerts", to: "/email-alerts", icon: List },
      { label: "Alert History", to: "/email-alerts/history", icon: History },
    ],
  },
  { to: "/tracking", label: "Tracking", icon: MapPin },

  // { to: "/payroll", label: "Payroll", icon: Banknote },
  {
    label: "Team", icon: UsersRound, children: [
      { label: "Roles", to: "/team/roles", icon: ShieldCheck },
      { label: "Users", to: "/team/users", icon: Users },
      { label: "Page Access", to: "/team/page-access", icon: KeyRound },
    ],
  },
  { to: "/change-password", label: "Change Password", icon: KeyRound },
  { to: "/notifications", label: "Notifications", icon: Bell, end: true },
  { to: "/vehicle-alerts", label: "Important Vehicle Alerts", icon: BellRing, badgeKey: "alerts" },
];
// flat list of real pages (for search + page title)
export const items = menu.flatMap((m) => (m.children ? m.children.filter((c) => !c.add) : [m]));


/* ---------- Sidebar dropdown group ---------- */
export const groupHas = (item, pathname) => item.children.some((c) => pathname === c.to || pathname.startsWith(c.to + "/"));

function SidebarGroup({ item, close, open, onToggle }: any) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const inside = groupHas(item, pathname);
  const Icon = item.icon;
  return (
    <div className={`menu-group ${open ? "open" : ""}`}>
      <button className={`menu-item group-btn ${inside ? "active" : ""}`} onClick={onToggle} aria-expanded={open}>
        <Icon size={17} strokeWidth={1.8} /> <span>{item.label}</span>
        <ChevronDown size={15} className="chev" />
      </button>
      {open && (
        <div className="submenu">
          {item.children.map((c) => c.add ? (
            <button key={c.label} className="menu-item sub" onClick={() => { close(); nav(c.to, { state: c.state || { openNew: true } }); }}>
              <c.icon size={15} /> {c.label}
            </button>
          ) : (
            <NavLink key={c.label} to={c.to} end onClick={close} className={({ isActive }) => `menu-item sub ${isActive ? "active" : ""}`}>
              <c.icon size={15} /> {c.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}


export default function Sidebar({ open, onClose, openGroup, onToggleGroup, onLogout }: any) {
  const allVehicles = useVehicles();
  const counts = { alerts: buildVehicleAlerts(allVehicles).length };
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand-logo">
        <img src={logo} alt="Travel Rich" />
      </div>
      <nav className="menu">
        {menu.map((m) => m.children ? (
          <SidebarGroup key={m.label} item={m} close={onClose} open={openGroup === m.label}
            onToggle={() => onToggleGroup(m.label)} />
        ) : (
          <NavLink key={m.to} to={m.to} end={m.end} onClick={onClose}
            className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}>
            <m.icon size={17} strokeWidth={1.8} /> <span>{m.label}</span>
            {m.badgeKey && counts[m.badgeKey] > 0 && <b className="menu-badge">{counts[m.badgeKey] > 99 ? "99+" : counts[m.badgeKey]}</b>}
          </NavLink>
        ))}
      </nav>
      <div className="menu-foot">
        <button onClick={onLogout}><LogOut size={17} strokeWidth={1.8} /> Logout</button>
      </div>
    </aside>
  );
}