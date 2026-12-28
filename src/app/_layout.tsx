import { COLORS } from '@/constants/colors';
import { PlanningProvider } from '@/context/PlanningContext';
import { DATABASE_NAME } from '@/database/connection';
import { initializeDatabase } from '@/database/init';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Alert } from 'react-native';

const calculatorScreenOptions = {
  headerShown: true,
  headerStyle: { backgroundColor: COLORS.surface },
  headerTintColor: COLORS.text,
};

export default function RootLayout() {
  return (
    <SQLiteProvider
      databaseName={DATABASE_NAME}
      onInit={initializeDatabase}
      onError={(error) =>
        Alert.alert('Database initialization error', error.message)
      }>
      <PlanningProvider>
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
        <Stack.Screen
          name="goals/purpose-wish"
          options={{ ...calculatorScreenOptions, title: 'Purpose / Wish' }}
        />
        <Stack.Screen
          name="goals/retirement"
          options={{ ...calculatorScreenOptions, title: 'Retirement Planning' }}
        />
        <Stack.Screen
          name="goals/savings-goals"
          options={{ ...calculatorScreenOptions, title: 'Savings Goals' }}
        />
        <Stack.Screen
          name="investments/portfolio-generation"
          options={{ ...calculatorScreenOptions, title: 'Portfolio Generation' }}
        />
        <Stack.Screen
          name="investments/portfolio-breakdown"
          options={{ ...calculatorScreenOptions, title: 'Portfolio Breakdown' }}
        />
        <Stack.Screen
          name="investments/investment-schedule"
          options={{ ...calculatorScreenOptions, title: 'Investment Schedule' }}
        />
        <Stack.Screen
          name="settings"
          options={{ ...calculatorScreenOptions, title: 'Data Management' }}
        />
        <Stack.Screen
          name="history"
          options={{ ...calculatorScreenOptions, title: 'Calculation History' }}
        />
      </Stack>
      </PlanningProvider>
    </SQLiteProvider>
  );
}