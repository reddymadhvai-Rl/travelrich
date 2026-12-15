
import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "./slices/authSlice";
import { masterReducer } from "./slices/masterSlice";
import vehicleReducer from "./slices/vehicleSlice";
import driverReducer from "./slices/driverSlice";
import companyReducer from "./slices/companySlice";

export const store = configureStore({
  reducer: {
    admin: adminReducer,
    master: masterReducer,
    vehicle: vehicleReducer,
    driver: driverReducer,
    company: companyReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
