import { Stack } from "expo-router";
import { AuthProvider } from "../screens/context/AuthContext";  // Updated path

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: "Register" }} />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="donor/dashboard" options={{ title: "Donor Dashboard" }} />
        <Stack.Screen name="donor/requests" options={{ title: "Blood Requests" }} />
        <Stack.Screen name="hospital/dashboard" options={{ title: "Hospital Dashboard" }} />
        <Stack.Screen name="hospital/requests" options={{ title: "Manage Requests" }} />
      </Stack>
    </AuthProvider>
  );
}