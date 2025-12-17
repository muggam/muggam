import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../store/store';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import useMonitorCalllogs from './hooks/useMonitorCalllogs';

// Inner component that can safely use hooks within Redux context
function AppContent() {
  // Use both your hooks here
  useMonitorCalllogs();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="index"
        options={{
          headerTitle: 'Login',
          headerShown: false,
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="signup"
        options={{
          headerTitle: 'Sign Up',
          headerShown: false,
          headerBackVisible: false,
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <PersistGate loading={null} persistor={persistor}>
          <AppContent />
        </PersistGate>
      </SafeAreaProvider>
    </Provider>
  );
}