import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import CalculatorNote from '../components/calculator/CalculatorNote';
import Screen from '../components/Screen';
import SectionTitle from '../components/SectionTitle';
import { usePlanning } from '../context/PlanningContext';
import { COLORS } from '../constants/colors';

export default function SettingsScreen() {
  const {
    databaseInfo,
    refreshDatabaseInfo,
    exportBackup,
    restoreBackup,
    clearHistory,
    clearAll,
  } = usePlanning();
  const [settingsError, setSettingsError] = useState(null);

  useEffect(() => {
    refreshDatabaseInfo().catch((error) => {
      setSettingsError(error.message);
    });
  }, [refreshDatabaseInfo]);

  const confirmClearHistory = () => {
    Alert.alert(
      'Clear calculation history',
      'Remove every saved calculation? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearHistory();
              await refreshDatabaseInfo();
              Alert.alert('History cleared', 'Calculation history was cleared.');
            } catch (error) {
              Alert.alert('Clear failed', error.message);
            }
          },
        },
      ]
    );
  };

  const confirmClearAll = () => {
    Alert.alert(
      'Clear all FinPlan data',
      'This permanently removes purposes, savings goals, retirement data, portfolios, schedules, obligations and history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAll();
              await refreshDatabaseInfo();
              Alert.alert('Data cleared', 'All FinPlan application data was cleared.');
            } catch (error) {
              Alert.alert('Clear failed', error.message);
            }
          },
        },
      ]
    );
  };

  const confirmRestore = () => {
    Alert.alert(
      'Restore FinPlan backup',
      'The selected backup will replace all existing FinPlan data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            try {
              const restored = await restoreBackup();
              if (restored) {
                await refreshDatabaseInfo();
                Alert.alert('Restore complete', 'The FinPlan backup was restored.');
              }
            } catch (error) {
              Alert.alert('Restore failed', error.message);
            }
          },
        },
      ]
    );
  };

  const exportData = async () => {
    try {
      await exportBackup();
      Alert.alert('Backup exported', 'The FinPlan backup file was prepared.');
    } catch (error) {
      Alert.alert('Export failed', error.message);
    }
  };

  const counts = databaseInfo?.counts || {};

  return (
    <Screen>
      <SectionTitle
        title="Data Management"
        subtitle="Manage local FinPlan storage and backup files."
      />
      <CalculatorNote>
        FinPlan stores data locally with Expo SQLite. SQLite is not encrypted by
        default. Backups are JSON files and should be handled carefully.
      </CalculatorNote>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Database information</Text>
        <Text style={styles.infoText}>
          Schema version: {databaseInfo?.schemaVersion ?? 'Loading'}
        </Text>
        <Text style={styles.infoText}>
          Purpose goals: {counts.purpose_goals ?? 0}
        </Text>
        <Text style={styles.infoText}>
          Savings goals: {counts.savings_goals ?? 0}
        </Text>
        <Text style={styles.infoText}>
          Retirement plans: {counts.retirement_plans ?? 0}
        </Text>
        <Text style={styles.infoText}>
          Portfolios: {counts.portfolios ?? 0}
        </Text>
        <Text style={styles.infoText}>
          Investment schedules: {counts.investment_schedules ?? 0}
        </Text>
        <Text style={styles.infoText}>
          Obligations: {counts.obligations ?? 0}
        </Text>
        <Text style={styles.infoText}>
          Calculation history: {counts.calculation_history ?? 0}
        </Text>
        {settingsError ? (
          <Text style={styles.errorText}>{settingsError}</Text>
        ) : null}
      </View>

      <View style={styles.actionCard}>
        <Text style={styles.actionTitle}>Backup and restore</Text>
        <Pressable onPress={exportData} style={styles.primaryButton}>
          <Text style={styles.primaryText}>Export backup</Text>
        </Pressable>
        <Pressable onPress={confirmRestore} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Restore backup</Text>
        </Pressable>
      </View>

      <View style={styles.actionCard}>
        <Text style={styles.actionTitle}>Clear data</Text>
        <Pressable onPress={confirmClearHistory} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Clear calculation history</Text>
        </Pressable>
        <Pressable onPress={confirmClearAll} style={styles.dangerButton}>
          <Text style={styles.dangerText}>Clear all application data</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    marginBottom: 16,
  },
  infoTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
  },
  infoText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },
  actionCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    marginBottom: 16,
  },
  actionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryText: {
    color: '#06201E',
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryButton: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  secondaryText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  dangerButton: {
    borderColor: COLORS.danger,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  dangerText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
});
