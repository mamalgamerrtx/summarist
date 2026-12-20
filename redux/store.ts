import { configureStore } from "@reduxjs/toolkit";
import modalReducer from "./modalSlice";
import playerReducer from "./playerSlice";
import userReducer from "./userSlice";

// A function, not a module-level store: each request on the server gets
// its own store, so users never share state.
export const makeStore = () =>
  configureStore({
    reducer: {
      modal: modalReducer,
      player: playerReducer,
      user: userReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
