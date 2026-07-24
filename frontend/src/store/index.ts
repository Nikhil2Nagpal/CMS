import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import contentReducer from "./contentSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      content: contentReducer,
    },
    devTools: process.env.NODE_ENV !== "production",
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
