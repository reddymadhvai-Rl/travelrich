import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { toast } from "./components/Toast.jsx";
import Layout from "./components/Layout.jsx";
import PageLoader, { PageErrorBoundary } from "./components/PageLoader.jsx";
/* Route pages are code-split: each one is downloaded only when it is first opened. */
const Login = lazy(() => import("./pages/Login.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const named = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));
const BookingsPage = named(() => import("./pages/Pages.jsx"), "BookingsPage");
const ExpensesPage = named(() => import("./pages/Pages.jsx"), "ExpensesPage");
const PaymentsPage = named(() => import("./pages/Pages.jsx"), "PaymentsPage");
const UsersPage = named(() => import("./pages/Pages.jsx"), "UsersPage");
const QuotationsPage = named(() => import("./pages/Sales.jsx"), "QuotationsPage");
const InvoicesPage = named(() => import("./pages/Sales.jsx"), "InvoicesPage");
const QuotationCreate = named(() => import("./pages/SalesCreate.jsx"), "QuotationCreate");
const InvoiceCreate = named(() => import("./pages/SalesCreate.jsx"), "InvoiceCreate");
const InvoiceView = lazy(() => import("./pages/InvoiceView.jsx"));
const EmailAlertsPage = named(() => import("./pages/EmailAlerts.jsx"), "EmailAlertsPage");
const EmailAlertLogPage = named(() => import("./pages/EmailAlerts.jsx"), "EmailAlertLogPage");
const CompanyVehiclesPage = lazy(() => import("./pages/CompanyVehicles.jsx"));
const CompanyLayout = named(() => import("./pages/company/CompanyPortal.jsx"), "CompanyLayout");
const CompanyProtected = named(() => import("./pages/company/CompanyPortal.jsx"), "CompanyProtected");
const CompanyDashboard = named(() => import("./pages/company/CompanyPortal.jsx"), "CompanyDashboard");
const CompanyVehiclesPortal = named(() => import("./pages/company/CompanyPortal.jsx"), "CompanyVehiclesPage");
const CompanyTracking = named(() => import("./pages/company/CompanyPortal.jsx"), "CompanyTracking");
const TrackingPage = lazy(() => import("./pages/Tracking.jsx"));
const TrackingMapPage = named(() => import("./pages/Tracking.jsx"), "TrackingMapPage");
const TodayAttendance = named(() => import("./pages/Attendance.jsx"), "TodayAttendance");
const MonthAttendance = named(() => import("./pages/Attendance.jsx"), "MonthAttendance");
const AddAttendance = named(() => import("./pages/Attendance.jsx"), "AddAttendance");
const ChangePassword = lazy(() => import("./pages/ChangePassword.jsx"));
const VehiclesList = lazy(() => import("./pages/VehiclesList.jsx"));
const AssignedVehiclesPage = lazy(() => import("./pages/AssignedVehicles.jsx"));
const VehicleForm = lazy(() => import("./pages/VehicleForm.jsx"));
const VehicleDetails = lazy(() => import("./pages/VehicleDetails.jsx"));
const PaymentHistory = lazy(() => import("./pages/PaymentHistory.jsx"));
const PurchasesPage = named(() => import("./pages/Fleet.jsx"), "PurchasesPage");
const ChallansPage = named(() => import("./pages/Fleet.jsx"), "ChallansPage");
const DriversPage = lazy(() => import("./pages/Drivers.jsx"));
const DriverForm = lazy(() => import("./pages/DriverForm.jsx"));
const RolesPage = named(() => import("./pages/Team.jsx"), "RolesPage");
const PageAccessPage = named(() => import("./pages/Team.jsx"), "PageAccessPage");
const AdvancePaymentsPage = named(() => import("./pages/Team.jsx"), "AdvancePaymentsPage");
const NotificationsPage = lazy(() => import("./pages/Notifications.jsx"));
const AllNotificationsPage = lazy(() => import("./pages/AllNotifications.jsx"));
const VehicleAlertsPage = lazy(() => import("./pages/VehicleAlerts.jsx"));
const VehicleChecklistPage = lazy(() => import("./pages/VehicleChecklist.jsx"));
const ResponseTypesPage = lazy(() => import("./pages/ResponseTypes.jsx"));
const DriverDetails = lazy(() => import("./pages/DriverDetails.jsx"));
const ExpenseHeadsPage = lazy(() => import("./pages/ExpenseHeads.jsx"));
const CompaniesPage = lazy(() => import("./pages/Companies.jsx"));
const FuelTypesPage = lazy(() => import("./pages/FuelTypes.jsx"));
const VehicleCategoriesPage = lazy(() => import("./pages/VehicleCategories.jsx"));
const StatesPage = lazy(() => import("./pages/States.jsx"));
const BranchesPage = lazy(() => import("./pages/Branches.jsx"));
const PayrollPage = lazy(() => import("./pages/Payroll.jsx"));
const PayslipPage = named(() => import("./pages/Payroll.jsx"), "PayslipPage");
const ManageProfilesPage = lazy(() => import("./pages/ManageProfiles.jsx"));
const ProfileFormPage = lazy(() => import("./pages/ProfileForm.jsx"));
const PayslipGeneratorPage = lazy(() => import("./pages/PayslipGenerator.jsx"));
const PayslipManagePage = lazy(() => import("./pages/PayslipManage.jsx"));
const PayslipViewPage = lazy(() => import("./pages/PayslipView.jsx"));
import { isAuthenticated } from "./auth.js";

function Protected({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}

/* Any page can navigate with  nav(path, { state: { toast: "Saved" } })  (optional toastType: "error" | "info")
   – the message is shown here once, for every page, then removed from the history state. */
function useRouteToast() {
  const { state, pathname, search } = useLocation();
  const nav = useNavigate();
  useEffect(() => {
    if (!state?.toast) return;
    (toast[state.toastType] || toast.success)(state.toast);
    const { toast: _t, toastType: _tt, ...rest } = state;
    nav(pathname + search, { replace: true, state: Object.keys(rest).length ? rest : null });
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
}

export default function App() {
  useRouteToast();
  return (
    <PageErrorBoundary>
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route path="/login" element={<Login role="admin" />} />
      <Route path="/company-login" element={<Login role="company" />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      {/* Company portal (separate login) */}
      <Route element={<CompanyProtected><CompanyLayout /></CompanyProtected>}>
        <Route path="/company" element={<CompanyDashboard />} />
        <Route path="/company/vehicles" element={<CompanyVehiclesPortal />} />
        <Route path="/company/tracking" element={<CompanyTracking />} />
      </Route>
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/notifications/all" element={<AllNotificationsPage />} />
        <Route path="/vehicle-alerts" element={<VehicleAlertsPage />} />
        <Route path="/vehicles" element={<VehiclesList />} />
        <Route path="/vehicles/new" element={<VehicleForm />} />
        <Route path="/vehicles/assignments" element={<AssignedVehiclesPage />} />
        <Route path="/vehicles/:id" element={<VehicleDetails />} />
        <Route path="/vehicles/:id/edit" element={<VehicleForm />} />
        <Route path="/drivers" element={<DriversPage />} />
        <Route path="/drivers/checklist" element={<VehicleChecklistPage />} />
        <Route path="/drivers/new" element={<DriverForm />} />
        <Route path="/drivers/:id/edit" element={<DriverForm />} />
        <Route path="/drivers/:id" element={<DriverDetails />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/expenses" element={<ExpensesPage />} />
        <Route path="/expense-heads" element={<ExpenseHeadsPage />} />
        <Route path="/attendance" element={<Navigate to="/attendance/today" replace />} />
        <Route path="/attendance/today" element={<TodayAttendance />} />
        <Route path="/attendance/add" element={<AddAttendance />} />
        <Route path="/attendance/month" element={<MonthAttendance />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/company-vehicles" element={<CompanyVehiclesPage />} />
        <Route path="/purchases" element={<PurchasesPage />} />
        <Route path="/challans" element={<ChallansPage />} />
        <Route path="/master" element={<Navigate to="/master/branches" replace />} />
        <Route path="/master/states" element={<StatesPage />} />
        <Route path="/master/branches" element={<BranchesPage />} />
        <Route path="/master/fuel-types" element={<FuelTypesPage />} />
        <Route path="/master/response-types" element={<ResponseTypesPage />} />
        <Route path="/master/vehicle-categories" element={<VehicleCategoriesPage />} />
        <Route path="/quotations" element={<QuotationsPage />} />
        <Route path="/quotations/add" element={<QuotationCreate />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/invoices/add" element={<InvoiceCreate />} />
        <Route path="/invoices/:id" element={<InvoiceView />} />
        <Route path="/email-alerts" element={<EmailAlertsPage />} />
        <Route path="/email-alerts/history" element={<EmailAlertLogPage />} />
        <Route path="/profiles" element={<ManageProfilesPage />} />
        <Route path="/profiles/new" element={<ProfileFormPage />} />
        <Route path="/profiles/:id/edit" element={<ProfileFormPage />} />
        <Route path="/payslips" element={<PayslipManagePage />} />
        <Route path="/payslips/add" element={<PayslipGeneratorPage />} />
        <Route path="/payslips/:id/edit" element={<PayslipGeneratorPage />} />
        <Route path="/payslips/:id" element={<PayslipViewPage />} />
        <Route path="/payroll" element={<PayrollPage />} />
        <Route path="/payroll/:empId" element={<PayslipPage />} />
        <Route path="/payments/history" element={<PaymentHistory />} />
        <Route path="/payments/advance" element={<AdvancePaymentsPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="/tracking/:id" element={<TrackingMapPage />} />
        <Route path="/team" element={<Navigate to="/team/users" replace />} />
        <Route path="/team/roles" element={<RolesPage />} />
        <Route path="/team/users" element={<UsersPage />} />
        <Route path="/team/page-access" element={<PageAccessPage />} />
        <Route path="/users" element={<Navigate to="/team/users" replace />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
    </PageErrorBoundary>
  );
}
