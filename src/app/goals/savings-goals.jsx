import { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import OptionGrid from '../../components/OptionGrid';
import ProgressBar from '../../components/ProgressBar';
import CalculatorActions from '../../components/calculator/CalculatorActions';
import CalculatorField from '../../components/calculator/CalculatorField';
import CalculatorFormCard from '../../components/calculator/CalculatorFormCard';
import CalculatorNote from '../../components/calculator/CalculatorNote';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { usePlanning } from '../../context/PlanningContext';
import { COLORS } from '../../constants/colors';
const {
  normalizeOptionalText,
  runMutationSafely,
} = require('../../utils/phase6b-utils');

const {
  calculateSavingsGoal,
  calculateSavingsGoalSummary,
  formatCurrency,
  parseNumber,
} = require('../../utils/financial-calculators');

const categoryOptions = [
  { label: 'Education', value: 'Education' },
  { label: 'Travel', value: 'Travel' },
  { label: 'Home', value: 'Home' },
  { label: 'Vehicle', value: 'Vehicle' },
  { label: 'Emergency', value: 'Emergency' },
  { label: 'Personal', value: 'Personal' },
  { label: 'Other', value: 'Other' },
];

export default function SavingsGoalsScreen() {
  const {
    savingsGoals,
    addSavingsGoal,
    updateSavingsGoal,
    removeSavingsGoal,
    updateSavingsGoalAmount,
    markSavingsGoalCompleted,
  } = usePlanning();
  const [goalName, setGoalName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentSaved, setCurrentSaved] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('Education');
  const [editingId, setEditingId] = useState(null);
  const [savedDrafts, setSavedDrafts] = useState({});
  const [mutationPending, setMutationPending] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const reset = () => {
    setGoalName('');
    setDescription('');
    setTargetAmount('');
    setCurrentSaved('');
    setTargetDate('');
    setCategory('Education');
    setEditingId(null);
  };

  const saveGoal = async () => {
    try {
      const trimmedName = goalName.trim();
      if (!trimmedName) throw new Error('Enter a goal name.');

      const calculation = calculateSavingsGoal({
        targetAmount,
        currentSaved,
        targetDate,
        currentDate: today,
      });
      const goal = {
        goalName: trimmedName,
        description: normalizeOptionalText(description).trim(),
        targetAmount: calculation.targetAmount,
        currentSaved: calculation.currentSaved,
        targetDate,
        category,
        completed: calculation.completed,
      };

      if (editingId) {
        await updateSavingsGoal({ ...goal, id: editingId });
      } else {
        await addSavingsGoal(goal);
      }
      reset();
    } catch (error) {
      Alert.alert('Check inputs', error.message);
    }
  };

  const editGoal = (goal) => {
    setGoalName(goal.goalName);
    setDescription(normalizeOptionalText(goal.description));
    setTargetAmount(String(goal.targetAmount));
    setCurrentSaved(String(goal.currentSaved));
    setTargetDate(goal.targetDate);
    setCategory(goal.category);
    setEditingId(goal.id);
  };

  const deleteGoal = (goal) => {
    Alert.alert(
      'Delete savings goal',
      `Delete "${goal.goalName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setMutationPending(true);
            await runMutationSafely(
              () => removeSavingsGoal(goal.id),
              (error) => Alert.alert('Delete failed', error.message)
            );
            setMutationPending(false);
          },
        },
      ]
    );
  };

  const updateSaved = async (goal) => {
    try {
      const saved = parseNumber(
        savedDrafts[goal.id] ?? goal.currentSaved,
        'Updated saved amount'
      );
      if (saved < 0) throw new Error('Saved amount cannot be negative.');
      const calculation = calculateSavingsGoal({
        targetAmount: goal.targetAmount,
        currentSaved: saved,
        targetDate: goal.targetDate,
        currentDate: today,
      });
      await updateSavingsGoalAmount(goal.id, calculation.currentSaved);
      setSavedDrafts((drafts) => ({
        ...drafts,
        [goal.id]: '',
      }));
    } catch (error) {
      Alert.alert('Check saved amount', error.message);
    }
  };

  const summary = calculateSavingsGoalSummary(savingsGoals);

  return (
    <Screen>
      <SectionTitle
        title="Savings Goals"
        subtitle="Create and track individual savings targets."
      />
      <CalculatorNote>
        Goals are saved locally on this device with SQLite. Target dates are
        entered in YYYY-MM-DD format.
      </CalculatorNote>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Goal Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryMetric}>
            <Text style={styles.summaryValue}>{summary.totalGoals}</Text>
            <Text style={styles.summaryLabel}>Total goals</Text>
          </View>
          <View style={styles.summaryMetric}>
            <Text style={styles.summaryValue}>
              {formatCurrency(summary.totalTargetAmount)}
            </Text>
            <Text style={styles.summaryLabel}>Target amount</Text>
          </View>
          <View style={styles.summaryMetric}>
            <Text style={styles.summaryValue}>
              {formatCurrency(summary.totalSavedAmount)}
            </Text>
            <Text style={styles.summaryLabel}>Amount saved</Text>
          </View>
          <View style={styles.summaryMetric}>
            <Text style={styles.summaryValue}>
              {summary.overallProgress.toFixed(2)}%
            </Text>
            <Text style={styles.summaryLabel}>Overall progress</Text>
          </View>
        </View>
      </View>

      <CalculatorFormCard>
        <CalculatorField
          label="Goal name"
          value={goalName}
          onChangeText={setGoalName}
          placeholder="For example, Emergency fund"
          keyboardType="default"
        />
        <CalculatorField
          label="Goal description (optional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Add a short note"
          keyboardType="default"
          multiline
          numberOfLines={3}
        />
        <CalculatorField
          label="Target amount (₹)"
          value={targetAmount}
          onChangeText={setTargetAmount}
        />
        <CalculatorField
          label="Current saved amount (₹)"
          value={currentSaved}
          onChangeText={setCurrentSaved}
        />
        <CalculatorField
          label="Target date (YYYY-MM-DD)"
          value={targetDate}
          onChangeText={setTargetDate}
          placeholder="2027-06-30"
          keyboardType="numbers-and-punctuation"
        />
        <OptionGrid
          options={categoryOptions}
          value={category}
          onChange={setCategory}
        />
        <CalculatorActions
          onCalculate={saveGoal}
          onReset={reset}
          calculateLabel={editingId ? 'Update Goal' : 'Save Goal'}
        />
      </CalculatorFormCard>

      <SectionTitle
        title="Your Savings Goals"
        subtitle="Update saved amounts and track progress."
      />
      {savingsGoals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No savings goals yet</Text>
          <Text style={styles.emptyCopy}>
            Add your first target above to begin tracking progress.
          </Text>
        </View>
      ) : (
        savingsGoals.map((goal) => {
          const calculation = calculateSavingsGoal({
            targetAmount: goal.targetAmount,
            currentSaved: goal.currentSaved,
            targetDate: goal.targetDate,
            currentDate: today,
          });
          const isCompleted = goal.completed || calculation.completed;

          return (
            <View key={goal.id} style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <View style={styles.goalHeading}>
                  <Text style={styles.category}>{goal.category}</Text>
                  <Text style={styles.goalName}>{goal.goalName}</Text>
                </View>
                {isCompleted && (
                  <Text style={styles.completedBadge}>Completed</Text>
                )}
              </View>
              {goal.description ? (
                <Text style={styles.description}>{goal.description}</Text>
              ) : null}

              <View style={styles.goalValues}>
                <View>
                  <Text style={styles.valueLabel}>Target</Text>
                  <Text style={styles.valueText}>
                    {formatCurrency(calculation.targetAmount)}
                  </Text>
                </View>
                <View style={styles.valueRight}>
                  <Text style={styles.valueLabel}>Saved</Text>
                  <Text style={styles.valueText}>
                    {formatCurrency(calculation.currentSaved)}
                  </Text>
                </View>
              </View>

              <ProgressBar progress={calculation.progressPercentage} />
              <View style={styles.progressLabels}>
                <Text style={styles.progressText}>
                  {calculation.progressPercentage.toFixed(2)}%
                </Text>
                <Text style={styles.progressText}>
                  Remaining {formatCurrency(calculation.remaining)}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Target date</Text>
                <Text style={styles.detailValue}>{goal.targetDate}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Required monthly savings</Text>
                <Text style={styles.detailValue}>
                  {isCompleted
                    ? 'Target reached'
                    : calculation.pastTargetDate
                      ? `Past due: ${formatCurrency(calculation.remaining)}`
                      : `${formatCurrency(calculation.requiredMonthlySavings)} / month`}
                </Text>
              </View>

              <View style={styles.updateRow}>
                <TextInput
                  value={savedDrafts[goal.id] ?? ''}
                  onChangeText={(value) =>
                    setSavedDrafts((drafts) => ({
                      ...drafts,
                      [goal.id]: value,
                    }))
                  }
                  keyboardType="decimal-pad"
                  placeholder="New saved amount"
                  placeholderTextColor={COLORS.textSecondary}
                  style={styles.savedInput}
                />
                <Pressable
                  onPress={() => updateSaved(goal)}
                  style={styles.updateButton}>
                  <Text style={styles.updateText}>Update</Text>
                </Pressable>
              </View>

              <View style={styles.cardActions}>
                <Pressable
                  onPress={() => editGoal(goal)}
                  style={styles.actionButton}>
                  <Text style={styles.actionText}>Edit</Text>
                </Pressable>
                {!isCompleted && (
                  <Pressable
                    onPress={async () => {
                      setMutationPending(true);
                      await runMutationSafely(
                        () => markSavingsGoalCompleted(goal.id),
                        (error) =>
                          Alert.alert('Update failed', error.message)
                      );
                      setMutationPending(false);
                    }}
                    disabled={mutationPending}
                    style={styles.actionButton}>
                    <Text style={styles.actionText}>Mark complete</Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={() => deleteGoal(goal)}
                  disabled={mutationPending}
                  style={styles.actionButton}>
                  <Text style={styles.removeText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: '#102D32',
    borderColor: '#1D5555',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  summaryMetric: {
    width: '50%',
    paddingVertical: 8,
    paddingRight: 8,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 4,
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
  goalCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    marginBottom: 12,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  goalHeading: {
    flex: 1,
    paddingRight: 10,
  },
  category: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  goalName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  completedBadge: {
    color: '#06201E',
    backgroundColor: COLORS.success,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 10,
    fontWeight: '800',
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  goalValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 12,
  },
  valueRight: {
    alignItems: 'flex-end',
  },
  valueLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  valueText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
  },
  progressText: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 10,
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
  updateRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  savedInput: {
    flex: 1,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 9,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  updateText: {
    color: '#06201E',
    fontSize: 12,
    fontWeight: '800',
  },
  cardActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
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
});
