import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import SectionTitle from '../components/SectionTitle';
import { usePlanning } from '../context/PlanningContext';
import { COLORS } from '../constants/colors';

export default function CalculationHistoryScreen() {
  const {
    calculationHistory,
    removeCalculationHistory,
    clearHistory,
  } = usePlanning();
  const [selectedId, setSelectedId] = useState(null);

  const selectedEntry = calculationHistory.find(
    (entry) => entry.id === selectedId
  );

  const clearAll = () => {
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
              setSelectedId(null);
            } catch (error) {
              Alert.alert('Clear failed', error.message);
            }
          },
        },
      ]
    );
  };

  const deleteEntry = (entry) => {
    Alert.alert(
      'Delete calculation',
      `Delete this ${entry.calculatorType} calculation?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeCalculationHistory(entry.id);
              if (selectedId === entry.id) setSelectedId(null);
            } catch (error) {
              Alert.alert('Delete failed', error.message);
            }
          },
        },
      ]
    );
  };

  return (
    <Screen>
      <SectionTitle
        title="Calculation History"
        subtitle="Review completed calculator inputs and results."
      />
      {calculationHistory.length > 0 && (
        <Pressable onPress={clearAll} style={styles.clearButton}>
          <Text style={styles.clearText}>Clear all history</Text>
        </Pressable>
      )}

      {calculationHistory.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No calculation history</Text>
          <Text style={styles.emptyCopy}>
            Completed calculator results will be saved here.
          </Text>
        </View>
      ) : (
        calculationHistory.map((entry) => (
          <View key={entry.id} style={styles.historyCard}>
            <Text style={styles.type}>{entry.calculatorType}</Text>
            {entry.mode ? (
              <Text style={styles.mode}>{entry.mode}</Text>
            ) : null}
            <Text style={styles.date}>
              {new Date(entry.calculatedAt).toLocaleString()}
            </Text>
            <View style={styles.cardActions}>
              <Pressable
                onPress={() =>
                  setSelectedId(selectedId === entry.id ? null : entry.id)
                }
                style={styles.actionButton}>
                <Text style={styles.actionText}>
                  {selectedId === entry.id ? 'Hide details' : 'View details'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => deleteEntry(entry)}
                style={styles.actionButton}>
                <Text style={styles.removeText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}

      {selectedEntry && (
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Inputs</Text>
          <Text style={styles.detailsText}>
            {JSON.stringify(selectedEntry.inputs, null, 2)}
          </Text>
          <Text style={styles.detailsTitle}>Results</Text>
          <Text style={styles.detailsText}>
            {JSON.stringify(selectedEntry.result, null, 2)}
          </Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  clearButton: {
    borderColor: COLORS.danger,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  clearText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyCopy: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    textAlign: 'center',
  },
  historyCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
  },
  type: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  mode: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  date: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 6,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  removeText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginTop: 4,
  },
  detailsTitle: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
  },
  detailsText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
});
