import { useEffect, useCallback, useRef } from "react";
import { Platform, PermissionsAndroid } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { removeSingleCallLog } from "../../store/slices/userSlice";
import CallLogs from "react-native-call-log";
import { useAddCallLogMutation } from "@/api/manageAdminLeads";
import NetInfo from "@react-native-community/netinfo";
import { usePathname } from "expo-router";
import { setCallLogUpdate } from "@/store/slices/helperSlice";
export default function useProcessCallLogs() {
  const dispatch = useDispatch();
  const pendingCallLogs = useSelector((state) => state.user.pendingCallLogs);
  const pendingCallLogsRef = useRef(pendingCallLogs);
  const isProcessing = useRef(false);
  const [addCallLog] = useAddCallLogMutation();
  const pathname = usePathname();

  useEffect(() => {
    pendingCallLogsRef.current = pendingCallLogs;
  }, [pendingCallLogs]);

  const normalizePhoneNumber = (phone) => {
    if (!phone) return "";
    let cleanNumber = phone.replace(/\D/g, "");
    if (cleanNumber.length === 10) return `+91${cleanNumber}`;
    if (phone.startsWith("+") && cleanNumber.length > 10)
      return `+${cleanNumber}`;
    return cleanNumber;
  };

  const matchPhoneNumber = (logNumber, targetNumber) => {
    const normalizedLog = normalizePhoneNumber(logNumber);
    const normalizedTarget = normalizePhoneNumber(targetNumber);
    if (normalizedLog === normalizedTarget) return true;
    const shorter =
      normalizedLog.length < normalizedTarget.length
        ? normalizedLog
        : normalizedTarget;
    const longer =
      normalizedLog.length >= normalizedTarget.length
        ? normalizedLog
        : normalizedTarget;
    return longer.endsWith(shorter);
  };

  const fetchCallLogsForNumber = async (phoneNumber) => {
    try {
      console.log(`Fetching call logs for number`);
      if (Platform.OS !== "android") return [];

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CALL_LOG
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) return [];

      const callLogs = await CallLogs.load(100);
      const filteredLogs = callLogs
        .filter((log) => matchPhoneNumber(log.phoneNumber, phoneNumber))
        .sort((a, b) => parseInt(b.timestamp) - parseInt(a.timestamp));

      console.log(
        `Filtered ${filteredLogs.length} call logs for ${phoneNumber}`
      );

      if (filteredLogs.length > 10) {
        const latestTen = filteredLogs.slice(0, 10);
        console.log("More than 10 logs found, returning latest 10:", latestTen);
        return latestTen;
      } else {
        console.log(
          `Found ${filteredLogs.length} logs, returning all:`,
          filteredLogs
        );
        return filteredLogs;
      }
    } catch (error) {
      console.log("Error fetching call logs:", error);
      return [];
    }
  };

  const formatCallLogsForApi = (callLogs, leadId) => {
    console.log("Formatting call logs for API:", callLogs);
    return callLogs.map((log) => ({
      leadId,
      callStartTime: log.timestamp,
      duration: log.duration,
      type: log.type,
    }));
  };

  const processNextCallLog = async () => {
    console.log("Starting to process call logs");
    if (!pendingCallLogsRef.current?.length || isProcessing.current) return;

    isProcessing.current = true;
    try {
      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected) {
        console.log("No internet connection, skipping API call");
        return;
      }

      for (const currentLog of pendingCallLogsRef.current) {
        const { phoneNumber, leadId } = currentLog;
        console.log(`Processing lead: ${leadId} with phone: ${phoneNumber}`);

        const callLogs = await fetchCallLogsForNumber(phoneNumber);
        console.log(`Found ${callLogs.length} calls for ${phoneNumber}`);

        if (callLogs.length > 0) {
          const formattedLogs = formatCallLogsForApi(callLogs, leadId);
          console.log("Formatted logs for API:", formattedLogs);

          try {
            const response = await addCallLog({
              logs: formattedLogs,
              leadId,
            }).unwrap();
            if (response) {
              const pageName = pathname?.split("/").pop() || "index";
              if (pageName === "leadDetails") {
                dispatch(setCallLogUpdate(true));
              }
            }

            dispatch(removeSingleCallLog(currentLog));
          } catch (apiError) {
            console.log("API call failed:", apiError);
            if (
              apiError?.status === "FETCH_ERROR" ||
              apiError?.message?.includes("network")
            ) {
              console.log("Network error, retaining log for retry");
            } else {
              dispatch(removeSingleCallLog(currentLog));
            }
          }
        } else {
          dispatch(removeSingleCallLog(currentLog));
        }
      }
    } catch (error) {
      console.log("Error processing call logs:", error);
    } finally {
      isProcessing.current = false;
    }
  };

  const processPendingLogs = useCallback(() => {
    console.log("****Initiating processing of pending call logs****", pendingCallLogsRef.current);
    if (pendingCallLogsRef.current?.length > 0) {
      console.log("Attempting to process pending logs");
      processNextCallLog();
    } else {
      console.log("No pending logs to process");
    }
  }, []);

  return { processCallLogs: processPendingLogs };
}
