import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isDisconnectModalOpen: false,
  isNetworkScreenRefresh: false,
  shareLeadFilterProject: {},
  callLogUpdate: false,
};

const helperSlice = createSlice({
  name: "helper",
  initialState,
  reducers: {
    setIsDisconnectModalOpen(state, action) {
      state.isDisconnectModalOpen = action.payload;
    },
    setIsNetworkScreenRefresh(state, action) {
      state.isNetworkScreenRefresh = action.payload;
    },
    setShareLeadFilterProject(state, action) {
      state.shareLeadFilterProject = action.payload;
    },
    setCallLogUpdate(state, action) {
      state.callLogUpdate = action.payload;
    },
  },
});

export const {
  setIsDisconnectModalOpen,
  setIsNetworkScreenRefresh,
  setShareLeadFilterProject,
  setCallLogUpdate,
} = helperSlice.actions;
export default helperSlice.reducer;
