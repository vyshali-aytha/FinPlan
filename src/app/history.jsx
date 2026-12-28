import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import SectionTitle from '../components/SectionTitle';
import { usePlanning } from '../context/PlanningContext';
import { COLORS } from '../constants/colors';
const {
  formatHistoryPayload,
} = require('../utils/history-format');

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
        calculationHistory.map((entry) => {
          const formatted = formatHistoryPayload(entry);
          return (
          <View key={entry.id} style={styles.historyCard}>
            <Text style={styles.type}>{formatted.calculatorType}</Text>
            {formatted.mode ? (
              <Text style={styles.mode}>{formatted.mode}</Text>
            ) : null}
            <Text style={styles.date}>
              {formatted.calculatedAt
                ? new Date(formatted.calculatedAt).toLocaleString()
                : 'Date unavailable'}
            </Text>
            {formatted.resultRows.slice(0, 3).map((row) => (
              <View key={row.label} style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{row.label}</Text>
                <Text style={styles.summaryValue}>{row.value}</Text>
              </View>
            ))}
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
          );
        })
      )}

      {selectedEntry && (
        <View style={styles.detailsCard}>
          {formatHistoryPayload(selectedEntry).inputRows.map((row) => (
            <View key={row.label} style={styles.detailRow}>
              <Text style={styles.detailLabel}>{row.label}</Text>
              <Text style={styles.detailValue}>{row.value}</Text>
            </View>
          ))}
          {formatHistoryPayload(selectedEntry).resultRows.map((row) => (
            <View key={row.label} style={styles.detailRow}>
              <Text style={styles.detailLabel}>{row.label}</Text>
              <Text style={styles.detailValue}>{row.value}</Text>
            </View>
          ))}
          {!formatHistoryPayload(selectedEntry).hasDetails && (
            <Text style={styles.detailsText}>
              Saved details are unavailable for this older record.
            </Text>
          )}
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  detailValue: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
  },
});
