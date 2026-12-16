
import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "./slices/authSlice";
import { masterReducer } from "./slices/masterSlice";

export const store = configureStore({
  reducer: {
    admin: adminReducer,
    master: masterReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
