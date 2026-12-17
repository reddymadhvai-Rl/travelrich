
import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "./slices/authSlice";
import { masterReducer } from "./slices/masterSlice";
import employeeReducer from "./slices/employeeSlice";

export const store = configureStore({
  reducer: {
    admin: adminReducer,
    master: masterReducer,
    employee: employeeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
