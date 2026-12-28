import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import OptionGrid from '../../components/OptionGrid';
import CalculatorActions from '../../components/calculator/CalculatorActions';
import CalculatorField from '../../components/calculator/CalculatorField';
import CalculatorFormCard from '../../components/calculator/CalculatorFormCard';
import CalculatorNote from '../../components/calculator/CalculatorNote';
import ResultCard from '../../components/calculator/ResultCard';
import SegmentedControl from '../../components/calculator/SegmentedControl';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { usePlanning } from '../../context/PlanningContext';
import { COLORS } from '../../constants/colors';
const {
  runMutationSafely,
} = require('../../utils/phase6b-utils');

const {
  calculatePurposeGoal,
  formatCurrency,
  formatPercent,
} = require('../../utils/financial-calculators');

const purposeOptions = [
  { label: 'Education', value: 'Education' },
  { label: 'Marriage', value: 'Marriage' },
  { label: 'Retirement', value: 'Retirement' },
  { label: 'Emergency Fund', value: 'Emergency Fund' },
  { label: 'Emergency Medical', value: 'Emergency Medical' },
  { label: 'Home Purchase', value: 'Home Purchase' },
  { label: 'Car Purchase', value: 'Car Purchase' },
  { label: 'Other / Custom Goal', value: 'Other / Custom Goal' },
];

export default function PurposeWishScreen() {
  const {
    purposeGoals,
    addPurposeGoal,
    updatePurposeGoal,
    removePurposeGoal,
  } = usePlanning();
  const [category, setCategory] = useState('Education');
  const [goalName, setGoalName] = useState('');
  const [currentCost, setCurrentCost] = useState('');
  const [inflationRate, setInflationRate] = useState('');
  const [durationMode, setDurationMode] = useState('years');
  const [years, setYears] = useState('');
  const [targetYear, setTargetYear] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [result, setResult] = useState(null);
  const [mutationPending, setMutationPending] = useState(false);

  const reset = () => {
    setCategory('Education');
    setGoalName('');
    setCurrentCost('');
    setInflationRate('');
    setDurationMode('years');
    setYears('');
    setTargetYear('');
    setEditingId(null);
    setResult(null);
  };

  const getYears = () => {
    if (durationMode === 'targetYear') {
      const selectedYear = Number(targetYear);
      const currentYear = new Date().getFullYear();
      if (!Number.isFinite(selectedYear) || selectedYear <= currentYear) {
        throw new Error('Target year must be later than the current year.');
      }
      return selectedYear - currentYear;
    }
    return Number(years);
  };

  const calculateAndSave = async () => {
    try {
      const trimmedName = goalName.trim();
      if (!trimmedName) {
        throw new Error('Enter a goal name.');
      }

      const duration = getYears();
      const calculation = calculatePurposeGoal({
        currentCost,
        annualInflationRate: inflationRate,
        years: duration,
      });
      const goal = {
        category,
        goalName: trimmedName,
        currentCost: calculation.currentCost,
        inflationRate: calculation.inflationRate,
        years: calculation.years,
        durationMode,
        targetYear:
          durationMode === 'targetYear' ? Number(targetYear) : null,
        futureCost: calculation.futureCost,
        additional: calculation.additional,
      };

      if (editingId) {
        await updatePurposeGoal({ ...goal, id: editingId });
      } else {
        await addPurposeGoal(goal);
      }

      setResult(calculation);
      setEditingId(null);
    } catch (error) {
      setResult(null);
      Alert.alert('Check inputs', error.message);
    }
  };

  const editGoal = (goal) => {
    setCategory(goal.category);
    setGoalName(goal.goalName);
    setCurrentCost(String(goal.currentCost));
    setInflationRate(String(goal.inflationRate));
    setDurationMode(goal.durationMode);
    setYears(goal.durationMode === 'years' ? String(goal.years) : '');
    setTargetYear(
      goal.durationMode === 'targetYear' ? String(goal.targetYear) : ''
    );
    setEditingId(goal.id);
    setResult(null);
  };

  const removeGoal = (goal) => {
    Alert.alert(
      'Remove purpose',
      `Remove "${goal.goalName}" from your plans?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setMutationPending(true);
            await runMutationSafely(
              () => removePurposeGoal(goal.id),
              (error) => Alert.alert('Remove failed', error.message)
            );
            setMutationPending(false);
          },
        },
      ]
    );
  };

  return (
    <Screen>
      <SectionTitle
        title="Purpose / Wish Planning"
        subtitle="Estimate how much a future purpose may cost."
      />
      <CalculatorNote>
        Future Cost = Current Cost × (1 + Inflation Rate/100)^Years. This is an
        estimate based on your assumption, not a guaranteed amount.
      </CalculatorNote>
      <CalculatorFormCard>
        <OptionGrid
          options={purposeOptions}
          value={category}
          onChange={setCategory}
        />
        <CalculatorField
          label="Goal name"
          value={goalName}
          onChangeText={setGoalName}
          placeholder="For example, Engineering education"
          keyboardType="default"
        />
        <CalculatorField
          label="Current estimated cost (₹)"
          value={currentCost}
          onChangeText={setCurrentCost}
        />
        <CalculatorField
          label="Expected annual inflation rate (%)"
          value={inflationRate}
          onChangeText={setInflationRate}
        />
        <SegmentedControl
          options={[
            { label: 'Years remaining', value: 'years' },
            { label: 'Target year', value: 'targetYear' },
          ]}
          value={durationMode}
          onChange={setDurationMode}
        />
        {durationMode === 'years' ? (
          <CalculatorField
            label="Years remaining"
            value={years}
            onChangeText={setYears}
          />
        ) : (
          <CalculatorField
            label="Target year"
            value={targetYear}
            onChangeText={setTargetYear}
            placeholder={String(new Date().getFullYear() + 5)}
            keyboardType="number-pad"
          />
        )}
        <CalculatorActions
          onCalculate={calculateAndSave}
          onReset={reset}
          calculateLabel={editingId ? 'Update Purpose' : 'Calculate & Save'}
        />
      </CalculatorFormCard>

      {result && (
        <ResultCard
          label="ESTIMATED FUTURE COST"
          value={formatCurrency(result.futureCost)}
          rows={[
            {
              label: 'Current estimated cost',
              value: formatCurrency(result.currentCost),
            },
            {
              label: 'Inflation rate',
              value: formatPercent(result.inflationRate),
            },
            { label: 'Years remaining', value: String(result.years) },
            {
              label: 'Additional amount',
              value: formatCurrency(result.additional),
            },
          ]}
        />
      )}

      <SectionTitle
        title="Your Purposes"
        subtitle="Saved plans are stored locally on this device with SQLite."
      />
      {purposeGoals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No purposes added</Text>
          <Text style={styles.emptyCopy}>
            Add a purpose above to estimate its future cost.
          </Text>
        </View>
      ) : (
        purposeGoals.map((goal) => (
          <View key={goal.id} style={styles.goalCard}>
            <Text style={styles.category}>{goal.category}</Text>
            <Text style={styles.goalName}>{goal.goalName}</Text>
            <Text style={styles.futureCost}>
              {formatCurrency(goal.futureCost)}
            </Text>
            <Text style={styles.goalCopy}>
              Current cost {formatCurrency(goal.currentCost)} ·{' '}
              {formatPercent(goal.inflationRate)} inflation · {goal.years} years
            </Text>
            <View style={styles.cardActions}>
              <Pressable onPress={() => editGoal(goal)} style={styles.actionButton}>
                <Text style={styles.actionText}>Edit</Text>
              </Pressable>
              <Pressable
                onPress={() => removeGoal(goal)}
                disabled={mutationPending}
                style={styles.actionButton}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  category: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  goalName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
  },
  futureCost: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 10,
  },
  goalCopy: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  actionButton: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  removeText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
});
