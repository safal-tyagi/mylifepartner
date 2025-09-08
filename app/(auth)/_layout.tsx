import { Stack } from 'expo-router'

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="phone-auth" />
      <Stack.Screen name="verify-otp" />
      <Stack.Screen name="email-auth" />
      <Stack.Screen name="email-verification" />
      <Stack.Screen name="callback" />
    </Stack>
  )
}
