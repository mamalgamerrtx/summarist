import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// The four summary text sizes the sidebar offers on the player page.
export const FONT_SIZES = [16, 18, 22, 26] as const;
export type FontSize = (typeof FONT_SIZES)[number];

const playerSlice = createSlice({
  name: "player",
  initialState: { fontSize: 16 as FontSize },
  reducers: {
    setFontSize: (state, action: PayloadAction<FontSize>) => {
      state.fontSize = action.payload;
    },
  },
});

export const { setFontSize } = playerSlice.actions;
export default playerSlice.reducer;
