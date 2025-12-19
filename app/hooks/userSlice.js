import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    pendingCallLogs: [], // Initial state for pending call logs
  },
  reducers: {
    setPendingCallLogs: (state, action) => {
      state.pendingCallLogs = action.payload; // Update the pending call logs
    },
    addPendingCallLog: (state, action) => {
      state.pendingCallLogs.push(action.payload); // Add a single call log
    },
    removePendingCallLog: (state, action) => {
      state.pendingCallLogs = state.pendingCallLogs.filter(
        (log) => log.id !== action.payload.id
      ); // Remove a specific call log
    },
  },
});

export const { setPendingCallLogs, addPendingCallLog, removePendingCallLog } =
  userSlice.actions;
export default userSlice.reducer;