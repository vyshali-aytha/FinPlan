import { COLORS } from '@/constants/colors';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const calculatorScreenOptions = {
  headerShown: true,
  headerStyle: { backgroundColor: COLORS.surface },
  headerTintColor: COLORS.text,
};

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
            ...calculatorScreenOptions,
            title: 'Simple Interest',
          }}
        />
        <Stack.Screen
          name="calculators/compound-interest"
          options={{ ...calculatorScreenOptions, title: 'Compound Interest' }}
        />
        <Stack.Screen
          name="calculators/sip-lumpsum"
          options={{ ...calculatorScreenOptions, title: 'SIP & Lumpsum' }}
        />
        <Stack.Screen
          name="calculators/fd-rd"
          options={{ ...calculatorScreenOptions, title: 'FD & RD' }}
        />
        <Stack.Screen
          name="calculators/emi-loan"
          options={{ ...calculatorScreenOptions, title: 'EMI & Loan' }}
        />
        <Stack.Screen
          name="calculators/cagr-xirr"
          options={{ ...calculatorScreenOptions, title: 'CAGR & XIRR' }}
        />
        <Stack.Screen
          name="calculators/inflation"
          options={{ ...calculatorScreenOptions, title: 'Inflation' }}
        />
      </Stack>
    </>
  );
}