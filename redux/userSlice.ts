import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Plan = "basic" | "premium" | "premium-plus";

interface UserState {
  uid: string | null;
  email: string | null;
  plan: Plan;
  // True until Firebase reports whether someone is already signed in.
  // Pages should show a skeleton while this is true.
  loading: boolean;
}

const initialState: UserState = {
  uid: null,
  email: null,
  plan: "basic",
  loading: true,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (
      state,
      action: PayloadAction<{ uid: string; email: string | null }>,
    ) => {
      state.uid = action.payload.uid;
      state.email = action.payload.email;
      state.loading = false;
    },
    clearUser: (state) => {
      state.uid = null;
      state.email = null;
      state.plan = "basic";
      state.loading = false;
    },
    // Filled in Phase 9 from the Stripe subscription.
    setPlan: (state, action: PayloadAction<Plan>) => {
      state.plan = action.payload;
    },
  },
});

export const { setUser, clearUser, setPlan } = userSlice.actions;
export default userSlice.reducer;
