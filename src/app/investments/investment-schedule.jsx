import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import OptionGrid from '../../components/OptionGrid';
import CalculatorField from '../../components/calculator/CalculatorField';
import CalculatorNote from '../../components/calculator/CalculatorNote';
import ResultCard from '../../components/calculator/ResultCard';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { usePlanning } from '../../context/PlanningContext';
import { COLORS } from '../../constants/colors';

const {
  generateInvestmentSchedule,
} = require('../../utils/portfolio-calculators');
const { formatCurrency } = require('../../utils/financial-calculators');
const {
  getSavedScheduleForm,
} = require('../../utils/phase6c-utils');

const frequencyOptions = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Quarterly', value: 'quarterly' },
  { label: 'Half-yearly', value: 'half-yearly' },
  { label: 'Yearly', value: 'yearly' },
];

export default function InvestmentScheduleScreen() {
  const { portfolios, schedules, addSchedule, removeSchedule } = usePlanning();
  const [selectedId, setSelectedId] = useState(portfolios[0]?.id || null);
  const [categoryId, setCategoryId] = useState('portfolio');
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [frequency, setFrequency] = useState('monthly');
  const [scheduleResult, setScheduleResult] = useState(null);
  const [mutationPending, setMutationPending] = useState(false);

  const selectedPortfolio = portfolios.find(
    (portfolio) => portfolio.id === selectedId
  );
  const categoryOptions = selectedPortfolio
    ? [
        { label: 'Entire portfolio', value: 'portfolio' },
        ...selectedPortfolio.categories.map((category) => ({
          label: category.label,
          value: category.id,
        })),
      ]
    : [{ label: 'Entire portfolio', value: 'portfolio' }];

  const selectSavedSchedule = (schedule) => {
    const form = getSavedScheduleForm(schedule);
    setSelectedId(form.portfolioId);
    setCategoryId(form.categoryId);
    setStartDate(form.startDate);
    setFrequency(form.frequency);
    setScheduleResult(null);
  };

  const deleteSavedSchedule = (schedule) => {
    Alert.alert(
      'Delete saved schedule',
      'Remove this saved schedule configuration?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setMutationPending(true);
            try {
              await removeSchedule(schedule.id);
            } catch (error) {
              Alert.alert('Delete failed', error.message);
            } finally {
              setMutationPending(false);
            }
          },
        },
      ]
    );
  };

  const calculate = async () => {
    try {
      if (!selectedPortfolio) throw new Error('Select a portfolio.');

      let monthlySip = selectedPortfolio.monthlySip;
      let annualReturn = 0;
      if (categoryId === 'portfolio') {
        annualReturn =
          selectedPortfolio.categories.reduce(
            (total, category) =>
              total +
              (category.expectedReturn * category.allocation) / 100,
            0
          ) || 0;
      } else {
        const category = selectedPortfolio.categories.find(
          (item) => item.id === categoryId
        );
        if (!category) throw new Error('Select a valid category.');
        monthlySip = category.monthlyInvestment;
        annualReturn = category.expectedReturn;
      }

      const result = generateInvestmentSchedule({
        monthlySip,
        timePeriod: selectedPortfolio.durationMonths,
        timeUnit: 'months',
        startDate,
        frequency,
        annualReturn,
      });
      setScheduleResult(result);
      await addSchedule({
        portfolioId: selectedPortfolio.id,
        categoryId,
        investmentAmount: monthlySip,
        startDate,
        frequency,
        durationMonths: selectedPortfolio.durationMonths,
        expectedReturn: annualReturn,
      });
    } catch (error) {
      setScheduleResult(null);
      Alert.alert('Check schedule inputs', error.message);
    }
  };

  return (
    <Screen>
      <SectionTitle
        title="Investment Schedule"
        subtitle="Review installment dates, projected maturity and gains."
      />
      <CalculatorNote>
        Scheduled values are projections. The selected portfolio return is
        assumed constant. Month-end dates are preserved when a frequency falls
        on a shorter month.
      </CalculatorNote>

      {portfolios.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No portfolio schedule available</Text>
          <Text style={styles.emptyCopy}>
            Create a portfolio in Portfolio Generation first.
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.sectionLabel}>Select portfolio</Text>
          <View style={styles.portfolioOptions}>
            {portfolios.map((portfolio) => (
              <Pressable
                key={portfolio.id}
                onPress={() => {
                  setSelectedId(portfolio.id);
                  setCategoryId('portfolio');
                  setScheduleResult(null);
                }}
                style={[
                  styles.portfolioOption,
                  portfolio.id === selectedId && styles.activeOption,
                ]}>
                <Text
                  style={[
                    styles.portfolioOptionText,
                    portfolio.id === selectedId && styles.activeOptionText,
                  ]}>
                  {portfolio.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <OptionGrid
            options={categoryOptions}
            value={categoryId}
            onChange={setCategoryId}
          />
          <CalculatorField
            label="Investment start date (YYYY-MM-DD)"
            value={startDate}
            onChangeText={setStartDate}
            placeholder="2026-01-31"
            keyboardType="numbers-and-punctuation"
          />
          <OptionGrid
            options={frequencyOptions}
            value={frequency}
            onChange={setFrequency}
          />
          <Pressable onPress={calculate} style={styles.calculateButton}>
            <Text style={styles.calculateText}>View Schedule</Text>
          </Pressable>
        </>
      )}

      <SectionTitle
        title="Saved Schedules"
        subtitle="Select a saved configuration to reuse it."
      />
      {schedules.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No saved schedules</Text>
          <Text style={styles.emptyCopy}>
            Schedule configurations will appear here after they are created.
          </Text>
        </View>
      ) : (
        schedules.map((schedule) => {
          const portfolio = portfolios.find(
            (item) => item.id === schedule.portfolioId
          );
          return (
            <View key={schedule.id} style={styles.savedScheduleCard}>
              <Text style={styles.savedScheduleTitle}>
                {portfolio?.name || 'Saved portfolio'}
              </Text>
              <Text style={styles.savedScheduleCopy}>
                {schedule.frequency} · {schedule.startDate} ·{' '}
                {formatCurrency(schedule.investmentAmount)}
              </Text>
              <View style={styles.savedScheduleActions}>
                <Pressable
                  onPress={() => selectSavedSchedule(schedule)}
                  style={styles.savedScheduleButton}>
                  <Text style={styles.savedScheduleAction}>Use schedule</Text>
                </Pressable>
                <Pressable
                  onPress={() => deleteSavedSchedule(schedule)}
                  disabled={mutationPending}
                  style={styles.savedScheduleButton}>
                  <Text style={styles.savedScheduleDelete}>Delete</Text>
                </Pressable>
              </View>
            </View>
          );
        })
      )}

      {scheduleResult && (
        <>
          <ResultCard
            label="SCHEDULE SUMMARY"
            value={formatCurrency(scheduleResult.projectedMaturity)}
            rows={[
              {
                label: 'Total invested',
                value: formatCurrency(scheduleResult.totalInvested),
              },
              {
                label: 'Estimated gain',
                value: formatCurrency(scheduleResult.totalGain),
              },
              {
                label: 'Installments',
                value: String(scheduleResult.schedule.length),
              },
            ]}
          />
          {scheduleResult.schedule.map((row) => (
            <View key={row.installment} style={styles.scheduleCard}>
              <View style={styles.scheduleHeader}>
                <Text style={styles.scheduleTitle}>
                  Installment {row.installment}
                </Text>
                <Text style={styles.scheduleDate}>{row.investmentDate}</Text>
              </View>
              <View style={styles.scheduleRow}>
                <Text style={styles.scheduleLabel}>Investment amount</Text>
                <Text style={styles.scheduleValue}>
                  {formatCurrency(row.amount)}
                </Text>
              </View>
              <View style={styles.scheduleRow}>
                <Text style={styles.scheduleLabel}>Months remaining</Text>
                <Text style={styles.scheduleValue}>{row.monthsRemaining}</Text>
              </View>
              <View style={styles.scheduleRow}>
                <Text style={styles.scheduleLabel}>Projected maturity</Text>
                <Text style={styles.scheduleValue}>
                  {formatCurrency(row.maturityValue)}
                </Text>
              </View>
              <View style={styles.scheduleRow}>
                <Text style={styles.scheduleLabel}>Estimated gain</Text>
                <Text style={styles.scheduleValue}>
                  {formatCurrency(row.gain)}
                </Text>
              </View>
            </View>
          ))}
        </>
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
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },
  portfolioOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  portfolioOption: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  activeOption: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  portfolioOptionText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  activeOptionText: {
    color: '#06201E',
  },
  calculateButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 4,
  },
  calculateText: {
    color: '#06201E',
    fontWeight: '800',
  },
  scheduleCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginTop: 12,
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  scheduleTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  scheduleDate: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  scheduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 7,
  },
  scheduleLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  scheduleValue: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
  },
  savedScheduleCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
  },
  savedScheduleTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  savedScheduleCopy: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  savedScheduleActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  savedScheduleButton: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  savedScheduleAction: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  savedScheduleDelete: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
});
