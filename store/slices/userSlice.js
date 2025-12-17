// store/slices/userSlice.js
import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    isLoggedIn: false,
    userDetails: null,
    userType: "",
    token: "",
    selectedProject: null,
    pendingCallLogs: [], // Ensure this is initialized as an empty array
  },
  reducers: {
    login(state, action) {
      state.isLoggedIn = true;
      state.userDetails = action.payload.data;
      state.userType = action.payload.userType;
    },
    logout(state) {
      state.isLoggedIn = false;
      state.userDetails = null;
      state.userType = "";
      state.token = "";
    },
    setUserDetails: (state, action) => {
      state.userDetails = action.payload;
    },
    setToken: (state, action) => {
      state.token = action.payload;
    },

    setSelectProject: (state, action) => {
      state.selectedProject = action.payload;
    },
    setPendingCallLogsToUpload: (state, action) => {
      if (!Array.isArray(state.pendingCallLogs)) {
        state.pendingCallLogs = []; // Initialize if undefined
      }

      // Check if leadId already exists
      const existingIndex = state.pendingCallLogs.findIndex(
        (log) => log.leadId === action.payload.leadId
      );

      if (existingIndex !== -1) {
        // Update existing entry
        state.pendingCallLogs[existingIndex] = {
          ...action.payload,
        };
      } else {
        // Add new entry
        state.pendingCallLogs.push({
          ...action.payload,
        });
      }
    },
    clearPendingCallLogs: (state) => {
      state.pendingCallLogs = [];
    },
    removeSingleCallLog: (state, action) => {
      const { leadId } = action.payload;
      state.pendingCallLogs = state.pendingCallLogs.filter(
        log => log.leadId !== leadId
      );
    },
  },
});

export const {
  login,
  logout,
  setToken,
  setUserDetails,
  setSelectProject,
  setPendingCallLogsToUpload,
  clearPendingCallLogs,
  removeSingleCallLog,
} = userSlice.actions;
export default userSlice.reducer;
