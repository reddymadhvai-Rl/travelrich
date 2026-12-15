# Folder structure (TypeScript)

```
src/
├── main.tsx  App.tsx  index.css  custom.d.ts
├── routes/            AppRoutes.tsx (lazy-loaded routes)
├── admin/
│   ├── components/    Sidebar, Header, DashboardLayout, Footer, ProtectedRoute
│   │   └── Modal/     ConfirmDialog, RecordFormModal, RecordViewModal, AssignVehicleModal, SendNotificationModal
│   └── pages/         every screen (Login, Dashboard, VehicleList, VehicleForm, DriverList, CompanyList, master data ...)
├── components/        shared UI: Button, Input, Select, Modal, Pagination, Loader, DataPage, EntryForm, DateField, NotFound ...
├── common/            validation.ts
├── config/            config.ts (BASE_URL + ENDPOINTS)
├── customHooks/       useOutside.ts
├── redux/
│   ├── store.ts  hooks.ts
│   ├── slices/        authSlice, vehicleSlice, driverSlice, companySlice, masterSlice (registry)
│   │   └── master/    one slice per Master Data: fuelTypeSlice, vehicleCategorySlice, vehicleMakeSlice,
│   │                  expenseHeadSlice, leaveTypeSlice, supportTitleSlice, siteLocationSlice
│   ├── api/           authApi, masterApi, siteLocationApi, vehicleApi, driverApi, companyApi
│   └── stores/        local (non-API) stores: vehicleStore, attendanceStore, masterStore ...
├── utils/             axiosInstance.ts, tokenStorage.ts, helpers.ts, driverShared.ts, payslipShared.tsx
└── assets/            images/, styles/
```
