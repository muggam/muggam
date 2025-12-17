import { useEffect, useRef } from "react";
import {
  AppState,
  PermissionsAndroid,
  NativeModules,
  NativeEventEmitter,
} from "react-native";
import NetInfo from "@react-native-community/netinfo";
import useProcessCallLogs from "./useProcessCallLogs";
import { useSelector } from "react-redux";

const { CallStateModule } = NativeModules;
const callStateEmitter = new NativeEventEmitter(CallStateModule);

export default function useMonitorCalllogs() {
  const appState = useRef(AppState.currentState);
  const { processCallLogs } = useProcessCallLogs();
  const pendingCallLogs = useSelector((state) => state.user.pendingCallLogs);
  const pendingCallLogsRef = useRef(pendingCallLogs);
  const lastProcessedTimeRef = useRef(0);
  const isConnectedRef = useRef(true);
  const isCallActiveRef = useRef(false); // Track if a call is ongoing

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

  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const debouncedProcessCallLogs = debounce(() => {
    const now = Date.now();
    if (
      now - lastProcessedTimeRef.current > 5000 &&
      isConnectedRef.current &&
      !isCallActiveRef.current // Only process if no call is active
    ) {
      processCallLogs();
      lastProcessedTimeRef.current = now;
    } else if (isCallActiveRef.current) {
      console.log("Call is active, delaying log processing until call ends...");
    }
  }, 2000);

  useEffect(() => {
    const requestPermissions = async () => {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
        {
          title: "Phone State Permission",
          message: "This app needs access to detect call states.",
          buttonPositive: "OK",
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    };

    requestPermissions().then((granted) => {
      if (!granted) {
        console.log("READ_PHONE_STATE permission denied");
        return;
      }

      CallStateModule.startListening();

      const subscription = callStateEmitter.addListener(
        "CallStateChanged",
        (data) => {
          const [event, phoneNumber] = data.split("|");
          const normalizedPhone = normalizePhoneNumber(phoneNumber);
          const isRelevantCall = pendingCallLogsRef.current.some(
            (log) => normalizePhoneNumber(log.phoneNumber) === normalizedPhone
          );

          if (isRelevantCall) {
            if (event === "Connected") {
              console.log(`Call to ${normalizedPhone} connected`);
              isCallActiveRef.current = true; // Mark call as active
            } else if (event === "Disconnected") {
              console.log(
                `Call to ${normalizedPhone} ended, processing logs...`
              );
              isCallActiveRef.current = false; // Mark call as ended
              processCallLogs(); // Process immediately on Disconnect
            } else if (event === "Incoming") {
              console.log(`Incoming call from ${normalizedPhone}`);
              isCallActiveRef.current = true; // Mark call as active
            }
          }
        }
      );

      const unsubscribeNetInfo = NetInfo.addEventListener((state) => {
        isConnectedRef.current = state.isConnected;
        if (state.isConnected && !isCallActiveRef.current) {
          console.log("Internet reconnected, processing pending logs...");
          debouncedProcessCallLogs();
        } else if (!state.isConnected) {
          console.log("Internet disconnected, waiting for reconnection...");
        } else {
          console.log("Internet reconnected, but call is active, waiting...");
        }
      });

      const appStateSubscription = AppState.addEventListener(
        "change",
        (nextAppState) => {
          if (
            appState.current.match(/inactive|background/) &&
            nextAppState === "active"
          ) {
            console.log("App resumed, checking call logs...");
            if (!isCallActiveRef.current) {
              debouncedProcessCallLogs(); // Only process if no call is active
            } else {
              console.log(
                "Call is active, skipping log processing until call ends..."
              );
            }
          }
          appState.current = nextAppState;
        }
      );

      debouncedProcessCallLogs();

      return () => {
        appStateSubscription.remove();
        unsubscribeNetInfo();
        subscription.remove();
        CallStateModule.stopListening();
        isCallActiveRef.current = false; // Reset on cleanup
      };
    });
  }, []);

  return null;
}
