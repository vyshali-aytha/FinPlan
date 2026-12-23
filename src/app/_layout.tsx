import { COLORS } from '@/constants/colors';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="calculators/simple-interest"
          options={{
            headerShown: true,
            title: 'Simple Interest',
            headerStyle: { backgroundColor: COLORS.surface },
            headerTintColor: COLORS.text,
          }}
        />
      </Stack>
    </>
  );
}