import { createSlice } from "@reduxjs/toolkit";

// Controls the auth modal, which can be opened from anywhere in the app
// (home page, sidebar, book page, settings).
interface ModalState {
  isOpen: boolean;
}

const initialState: ModalState = { isOpen: false };

const modalSlice = createSlice({
  name: "modal",
  initialState,
  reducers: {
    openModal: (state) => {
      state.isOpen = true;
    },
    closeModal: (state) => {
      state.isOpen = false;
    },
  },
});

export const { openModal, closeModal } = modalSlice.actions;
export default modalSlice.reducer;
