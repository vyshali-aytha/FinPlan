import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import OptionGrid from '../../components/OptionGrid';
import CalculatorActions from '../../components/calculator/CalculatorActions';
import CalculatorField from '../../components/calculator/CalculatorField';
import CalculatorFormCard from '../../components/calculator/CalculatorFormCard';
import CalculatorNote from '../../components/calculator/CalculatorNote';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { usePlanning } from '../../context/PlanningContext';
import { COLORS } from '../../constants/colors';

const {
  calculateNextDueDate,
  getObligationSections,
} = require('../../utils/obligation-utils');
const { formatCurrency } = require('../../utils/financial-calculators');
const {
  mergeObligationEdit,
  runMutationSafely,
} = require('../../utils/phase6b-utils');

const categoryOptions = [
  { label: 'Rent', value: 'Rent' },
  { label: 'Loan EMI', value: 'Loan EMI' },
  { label: 'Insurance', value: 'Insurance' },
  { label: 'Tuition', value: 'Tuition' },
  { label: 'Credit Card', value: 'Credit Card' },
  { label: 'Utility Bill', value: 'Utility Bill' },
  { label: 'Subscription', value: 'Subscription' },
  { label: 'Other', value: 'Other' },
];

const frequencyOptions = [
  { label: 'One-time', value: 'one-time' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Quarterly', value: 'quarterly' },
  { label: 'Half-yearly', value: 'half-yearly' },
  { label: 'Yearly', value: 'yearly' },
];

export default function ObligationsScreen() {
  const {
    obligations,
    addObligation,
    updateObligation,
    removeObligation,
    updateObligationStatus,
  } = usePlanning();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Rent');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingObligation, setEditingObligation] = useState(null);
  const [mutationPending, setMutationPending] = useState(false);

  const reset = () => {
    setName('');
    setCategory('Rent');
    setAmount('');
    setDueDate('');
    setFrequency('monthly');
    setNotes('');
    setEditingId(null);
    setEditingObligation(null);
  };

  const saveObligation = async () => {
    try {
      if (!name.trim()) throw new Error('Enter an obligation name.');
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount < 0) {
        throw new Error('Amount must be a valid non-negative number.');
      }
      const nextDueDate = calculateNextDueDate(dueDate, frequency);
      const fields = {
        name: name.trim(),
        category,
        amount: numericAmount,
        dueDate,
        frequency,
        notes: notes.trim(),
      };

      if (editingId) {
        const obligation = mergeObligationEdit(
          editingObligation,
          fields,
          calculateNextDueDate
        );
        await updateObligation(obligation);
      } else {
        await addObligation({ ...fields, nextDueDate, status: 'pending' });
      }
      reset();
    } catch (error) {
      Alert.alert('Check obligation inputs', error.message);
    }
  };

  const editObligation = (obligation) => {
    setName(obligation.name);
    setCategory(obligation.category);
    setAmount(String(obligation.amount));
    setDueDate(obligation.dueDate);
    setFrequency(obligation.frequency);
    setNotes(obligation.notes || '');
    setEditingId(obligation.id);
    setEditingObligation(obligation);
  };

  const deleteObligationConfirm = (obligation) => {
    Alert.alert(
      'Delete obligation',
      `Delete "${obligation.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setMutationPending(true);
            await runMutationSafely(
              () => removeObligation(obligation.id),
              (error) => Alert.alert('Delete failed', error.message)
            );
            setMutationPending(false);
          },
        },
      ]
    );
  };

  const markPaid = async (obligation) => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const nextDueDate =
        obligation.frequency === 'one-time'
          ? obligation.nextDueDate
          : calculateNextDueDate(
              obligation.nextDueDate,
              obligation.frequency,
              today,
              false
            );
      await updateObligationStatus(obligation.id, 'paid', nextDueDate);
    } catch (error) {
      Alert.alert('Status update failed', error.message);
    }
  };

  const markPending = async (obligation) => {
    try {
      await updateObligationStatus(
        obligation.id,
        'pending',
        obligation.nextDueDate
      );
    } catch (error) {
      Alert.alert('Status update failed', error.message);
    }
  };

  const sections = getObligationSections(obligations);

  return (
    <Screen safeAreaTop safeAreaBottom={false} contentStyle={styles.tabContent}>
      <SectionTitle
        title="Obligations"
        subtitle="Manage recurring payments and financial commitments."
      />
      <CalculatorNote>
        Recurring obligations update their next due date without creating a
        duplicate record.
      </CalculatorNote>
      <CalculatorFormCard>
        <CalculatorField
          label="Obligation name"
          value={name}
          onChangeText={setName}
          placeholder="For example, Apartment rent"
          keyboardType="default"
        />
        <OptionGrid
          options={categoryOptions}
          value={category}
          onChange={setCategory}
        />
        <CalculatorField
          label="Amount (₹)"
          value={amount}
          onChangeText={setAmount}
        />
        <CalculatorField
          label="Due date (YYYY-MM-DD)"
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="2026-12-31"
          keyboardType="numbers-and-punctuation"
        />
        <OptionGrid
          options={frequencyOptions}
          value={frequency}
          onChange={setFrequency}
        />
        <CalculatorField
          label="Notes (optional)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Add payment details"
          keyboardType="default"
          multiline
          numberOfLines={3}
        />
        <CalculatorActions
          onCalculate={saveObligation}
          onReset={reset}
          calculateLabel={editingId ? 'Update Obligation' : 'Add Obligation'}
        />
      </CalculatorFormCard>

      <SectionTitle
        title="Upcoming"
        subtitle="Pending and next recurring payments."
      />
      {sections.upcoming.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No upcoming obligations</Text>
          <Text style={styles.emptyCopy}>
            Added obligations will appear here.
          </Text>
        </View>
      ) : (
        sections.upcoming.map((obligation) => (
          <ObligationCard
            key={obligation.id}
            obligation={obligation}
            onEdit={editObligation}
            onDelete={deleteObligationConfirm}
            onMarkPaid={markPaid}
            onMarkPending={markPending}
            mutationPending={mutationPending}
          />
        ))
      )}

      <SectionTitle
        title="Overdue"
        subtitle="Pending obligations whose due date has passed."
      />
      {sections.overdue.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No overdue obligations</Text>
          <Text style={styles.emptyCopy}>
            Overdue pending payments will appear here.
          </Text>
        </View>
      ) : (
        sections.overdue.map((obligation) => (
          <ObligationCard
            key={obligation.id}
            obligation={obligation}
            onEdit={editObligation}
            onDelete={deleteObligationConfirm}
            onMarkPaid={markPaid}
            onMarkPending={markPending}
            mutationPending={mutationPending}
          />
        ))
      )}
    </Screen>
  );
}

function ObligationCard({
  obligation,
  onEdit,
  onDelete,
  onMarkPaid,
  onMarkPending,
  mutationPending,
}) {
  return (
    <View style={styles.obligationCard}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeading}>
          <Text style={styles.category}>{obligation.category}</Text>
          <Text style={styles.obligationName}>{obligation.name}</Text>
        </View>
        <Text style={styles.status}>{obligation.status}</Text>
      </View>
      <Text style={styles.amount}>{formatCurrency(obligation.amount)}</Text>
      <Text style={styles.detail}>
        {obligation.frequency} · Due {obligation.nextDueDate}
      </Text>
      {obligation.notes ? (
        <Text style={styles.notes}>{obligation.notes}</Text>
      ) : null}
      <View style={styles.cardActions}>
        <Pressable
          onPress={() => onEdit(obligation)}
          style={styles.actionButton}>
          <Text style={styles.actionText}>Edit</Text>
        </Pressable>
        {obligation.status === 'pending' ? (
          <Pressable
            onPress={() => onMarkPaid(obligation)}
            style={styles.actionButton}>
            <Text style={styles.actionText}>Mark paid</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => onMarkPending(obligation)}
            style={styles.actionButton}>
            <Text style={styles.actionText}>Mark pending</Text>
          </Pressable>
        )}
        <Pressable
          onPress={() => onDelete(obligation)}
          disabled={mutationPending}
          style={styles.actionButton}>
          <Text style={styles.removeText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContent: {
    paddingBottom: 24,
  },
  emptyState: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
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
  obligationCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardHeading: {
    flex: 1,
  },
  category: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  obligationName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  status: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  amount: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 10,
  },
  detail: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },
  notes: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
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
