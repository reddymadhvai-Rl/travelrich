import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { toast } from "../components/Toast";
import DashboardLayout from "../admin/components/DashboardLayout";
import ProtectedRoute from "../admin/components/ProtectedRoute";
import PageLoader, { PageErrorBoundary } from "../components/Loader";
import NotFound from "../components/NotFound";
/* Route pages are code-split: each one is downloaded only when it is first opened. */
const Login = lazy(() => import("../admin/pages/Login"));
const ForgotPassword = lazy(() => import("../admin/pages/ForgotPassword"));
const Dashboard = lazy(() => import("../admin/pages/Dashboard"));
const named = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));
const BookingsPage = named(() => import("../admin/pages/BookingsPages"), "BookingsPage");
const BookingForm = lazy(() => import("../admin/pages/BookingForm"));
const BookingInvoice = lazy(() => import("../admin/pages/BookingInvoice"));
const PackagesPage = lazy(() => import("../admin/pages/Packages"));
const ExpensesPage = lazy(() => import("../admin/pages/Expenses"));
const PaymentsPage = named(() => import("../admin/pages/BookingsPages"), "PaymentsPage");
const UsersPage = named(() => import("../admin/pages/BookingsPages"), "UsersPage");
const QuotationsPage = named(() => import("../admin/pages/Sales"), "QuotationsPage");
const InvoicesPage = named(() => import("../admin/pages/Sales"), "InvoicesPage");
const QuotationForm = lazy(() => import("../admin/pages/QuotationForm"));
const QuotationView = lazy(() => import("../admin/pages/QuotationView"));
const InvoiceCreate = named(() => import("../admin/pages/SalesCreate"), "InvoiceCreate");
const InvoiceView = lazy(() => import("../admin/pages/InvoiceView"));
const EmailAlertsPage = named(() => import("../admin/pages/EmailAlerts"), "EmailAlertsPage");
const EmailAlertLogPage = named(() => import("../admin/pages/EmailAlerts"), "EmailAlertLogPage");
const CompanyVehiclesPage = lazy(() => import("../admin/pages/CompanyVehicles"));
const CompanyLayout = named(() => import("../admin/pages/CompanyPortal"), "CompanyLayout");
const CompanyProtected = named(() => import("../admin/pages/CompanyPortal"), "CompanyProtected");
const CompanyDashboard = named(() => import("../admin/pages/CompanyPortal"), "CompanyDashboard");
const CompanyVehiclesPortal = named(() => import("../admin/pages/CompanyPortal"), "CompanyVehiclesPage");
const CompanyTracking = named(() => import("../admin/pages/CompanyPortal"), "CompanyTracking");
const TrackingPage = lazy(() => import("../admin/pages/Tracking"));
const TrackingMapPage = named(() => import("../admin/pages/Tracking"), "TrackingMapPage");
const TodayAttendance = named(() => import("../admin/pages/Attendance"), "TodayAttendance");
const MonthAttendance = named(() => import("../admin/pages/Attendance"), "MonthAttendance");
const AddAttendance = named(() => import("../admin/pages/Attendance"), "AddAttendance");
const ChangePassword = lazy(() => import("../admin/pages/ChangePassword"));
const VehiclesList = lazy(() => import("../admin/pages/VehicleList"));
const AssignedVehiclesPage = lazy(() => import("../admin/pages/AssignedVehicles"));
const VehicleForm = lazy(() => import("../admin/pages/VehicleForm"));
const VehicleDetails = lazy(() => import("../admin/pages/VehicleDetails"));
const PaymentHistory = lazy(() => import("../admin/pages/PaymentHistory"));
const PurchasesPage = named(() => import("../admin/pages/Fleet"), "PurchasesPage");
const ChallansPage = lazy(() => import("../admin/pages/Challans"));
const ChallanTypesPage = lazy(() => import("../admin/pages/ChallanTypes"));
const RolesPage = named(() => import("../admin/pages/Team"), "RolesPage");
const PageAccessPage = named(() => import("../admin/pages/Team"), "PageAccessPage");
const AdvancePaymentsPage = named(() => import("../admin/pages/Team"), "AdvancePaymentsPage");
const NotificationsPage = lazy(() => import("../admin/pages/Notifications"));
const AllNotificationsPage = lazy(() => import("../admin/pages/AllNotifications"));
const VehicleAlertsPage = lazy(() => import("../admin/pages/VehicleAlerts"));
const SpareDriversPage = lazy(() => import("../admin/pages/SpareDrivers"));
const DriverAssignmentsPage = lazy(() => import("../admin/pages/DriverAssignments"));
const VehicleChecklistPage = lazy(() => import("../admin/pages/VehicleChecklist"));
const ResponseTypesPage = lazy(() => import("../admin/pages/ResponseTypes"));
const ExpenseSubCategoriesPage = lazy(() => import("../admin/pages/ExpenseSubCategories"));
const ExpenseCategoriesPage = lazy(() => import("../admin/pages/ExpenseCategories"));
const ExpenseHeadsPage = lazy(() => import("../admin/pages/ExpenseHeads"));
const CompanyFormPage = lazy(() => import("../admin/pages/CompanyForm"));
const CompaniesPage = lazy(() => import("../admin/pages/CompanyList"));
const FuelTypesPage = lazy(() => import("../admin/pages/FuelTypes"));
const MaritalStatusesPage = lazy(() => import("../admin/pages/MaritalStatuses"));
const BloodGroupsPage = lazy(() => import("../admin/pages/BloodGroups"));
const CompanyTypesPage = lazy(() => import("../admin/pages/CompanyTypes"));
const LicenseTypesPage = lazy(() => import("../admin/pages/LicenseTypes"));
const SalaryTypesPage = lazy(() => import("../admin/pages/SalaryTypes"));
const VehicleCategoriesPage = lazy(() => import("../admin/pages/VehicleCategories"));
const LeavesPage = lazy(() => import("../admin/pages/Leaves"));
const LeaveTypesPage = lazy(() => import("../admin/pages/LeaveTypes"));
const SupportTitlesPage = lazy(() => import("../admin/pages/SupportTitles"));
const VehicleMakesPage = lazy(() => import("../admin/pages/VehicleMakes"));
const VehicleModelsPage = lazy(() => import("../admin/pages/VehicleModels"));
const SiteLocationsPage = lazy(() => import("../admin/pages/SiteLocations"));
const RoutesPage = lazy(() => import("../admin/pages/Routes"));
const TripsPage = lazy(() => import("../admin/pages/Trips"));
const SeatingCapacitiesPage = lazy(() => import("../admin/pages/SeatingCapacities"));
const TaxStatementsPage = lazy(() => import("../admin/pages/TaxStatements"));
const StatesPage = lazy(() => import("../admin/pages/States"));
const BranchesPage = lazy(() => import("../admin/pages/Branches"));
const PayrollSetupManagePage = lazy(() => import("../admin/pages/PayrollSetupManage"));
const PayrollSetupFormPage = lazy(() => import("../admin/pages/PayrollSetupForm"));
const PayrollPage = lazy(() => import("../admin/pages/Payroll"));
const PayslipPage = named(() => import("../admin/pages/Payroll"), "PayslipPage");
const ManageProfilesPage = lazy(() => import("../admin/pages/ManageProfiles"));
const ProfileViewPage = lazy(() => import("../admin/pages/ProfileView"));
const ProfileFormPage = lazy(() => import("../admin/pages/ProfileForm"));
const PayslipGeneratorPage = lazy(() => import("../admin/pages/PayslipGenerator"));
const PayslipManagePage = lazy(() => import("../admin/pages/PayslipManage"));
const PayslipViewPage = lazy(() => import("../admin/pages/PayslipView"));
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

export default function AppRoutes() {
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
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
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
        <Route path="/drivers" element={<Navigate to="/profiles" replace />} />
        <Route path="/drivers/spare" element={<SpareDriversPage />} />
        <Route path="/drivers/assignments" element={<DriverAssignmentsPage />} />
        <Route path="/drivers/checklist" element={<VehicleChecklistPage />} />
        <Route path="/drivers/new" element={<Navigate to="/profiles/new" replace />} />
        <Route path="/drivers/:id/edit" element={<Navigate to="/profiles" replace />} />
        <Route path="/drivers/:id" element={<Navigate to="/profiles" replace />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/bookings/add" element={<BookingForm key="add" />} />
        <Route path="/bookings/:id/edit" element={<BookingForm key="edit" />} />
        <Route path="/bookings/:id" element={<BookingInvoice />} />
        <Route path="/expenses" element={<ExpensesPage />} />
        <Route path="/expense-sub-categories" element={<ExpenseSubCategoriesPage />} />
        <Route path="/expense-categories" element={<ExpenseCategoriesPage />} />
        <Route path="/expense-heads" element={<ExpenseHeadsPage />} />
        <Route path="/attendance" element={<Navigate to="/attendance/today" replace />} />
        <Route path="/attendance/today" element={<TodayAttendance />} />
        <Route path="/attendance/add" element={<AddAttendance />} />
        <Route path="/attendance/month" element={<MonthAttendance />} />
        <Route path="/attendance/payroll-setup" element={<PayrollSetupManagePage />} />
        <Route path="/attendance/payroll-setup/add" element={<PayrollSetupFormPage key="add" mode="add" />} />
        <Route path="/attendance/payroll-setup/:id/edit" element={<PayrollSetupFormPage key="edit" mode="edit" />} />
        <Route path="/attendance/payroll-setup/:id" element={<PayrollSetupFormPage key="view" mode="view" />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/companies/new" element={<CompanyFormPage />} />
        <Route path="/companies/:id/edit" element={<CompanyFormPage />} />
        <Route path="/company-vehicles" element={<CompanyVehiclesPage />} />
        <Route path="/purchases" element={<PurchasesPage />} />
        <Route path="/challans" element={<ChallansPage />} />
        <Route path="/master" element={<Navigate to="/master/branches" replace />} />
        <Route path="/master/packages" element={<PackagesPage />} />
        <Route path="/master/states" element={<StatesPage />} />
        <Route path="/master/seating-capacity" element={<SeatingCapacitiesPage />} />
        <Route path="/master/tax-statements" element={<TaxStatementsPage />} />
        <Route path="/master/branches" element={<BranchesPage />} />
        <Route path="/master/challan-type" element={<ChallanTypesPage />} />
        <Route path="/master/fuel-types" element={<FuelTypesPage />} />
        <Route path="/master/marital-statuses" element={<MaritalStatusesPage />} />
        <Route path="/master/blood-groups" element={<BloodGroupsPage />} />
        <Route path="/master/company-types" element={<CompanyTypesPage />} />
        <Route path="/master/license-types" element={<LicenseTypesPage />} />
        <Route path="/master/salary-types" element={<SalaryTypesPage />} />
        <Route path="/master/response-types" element={<ResponseTypesPage />} />
        <Route path="/master/vehicle-categories" element={<VehicleCategoriesPage />} />
        <Route path="/master/vehicle-make" element={<VehicleMakesPage />} />
        <Route path="/master/vehicle-models" element={<VehicleModelsPage />} />
        <Route path="/master/site-locations" element={<SiteLocationsPage />} />
        <Route path="/master/routes" element={<RoutesPage />} />
        <Route path="/trips" element={<TripsPage />} />
        <Route path="/leaves" element={<LeavesPage />} />
        <Route path="/master/leave-types" element={<LeaveTypesPage />} />
        <Route path="/master/support-titles" element={<SupportTitlesPage />} />
        <Route path="/quotations" element={<QuotationsPage />} />
        <Route path="/quotations/add" element={<QuotationForm />} />
        <Route path="/quotations/:id/edit" element={<QuotationForm />} />
        <Route path="/quotations/:id" element={<QuotationView />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/invoices/add" element={<InvoiceCreate />} />
        <Route path="/invoices/:id" element={<InvoiceView />} />
        <Route path="/email-alerts" element={<EmailAlertsPage />} />
        <Route path="/email-alerts/history" element={<EmailAlertLogPage />} />
        <Route path="/profiles" element={<ManageProfilesPage />} />
        <Route path="/profiles/new" element={<ProfileFormPage />} />
        <Route path="/profiles/:id/edit" element={<ProfileFormPage />} />
        <Route path="/profiles/:id" element={<ProfileViewPage />} />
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
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
    </PageErrorBoundary>
  );
}
