import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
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
  PORTFOLIO_CATEGORIES,
  calculatePortfolioProjection,
  validateAllocation,
} = require('../../utils/portfolio-calculators');
const { formatCurrency } = require('../../utils/financial-calculators');
const {
  runMutationSafely,
} = require('../../utils/phase6b-utils');

function createCategories() {
  return PORTFOLIO_CATEGORIES.map((category, index) => ({
    ...category,
    allocation: index === 0 ? '40' : index === 1 ? '25' : index === 2 ? '20' : index === 3 ? '10' : '5',
    expectedReturn: index === 0 ? '7' : index === 1 ? '12' : index === 2 ? '15' : index === 3 ? '18' : '8',
    taxType: 'No tax estimate',
    taxRate: '0',
  }));
}

export default function PortfolioGenerationScreen() {
  const {
    portfolios,
    addPortfolio,
    updatePortfolio,
    removePortfolio,
  } = usePlanning();
  const [portfolioName, setPortfolioName] = useState('');
  const [monthlySip, setMonthlySip] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [timeUnit, setTimeUnit] = useState('years');
  const [method, setMethod] = useState('cagr');
  const [categories, setCategories] = useState(createCategories);
  const [editingId, setEditingId] = useState(null);
  const [result, setResult] = useState(null);
  const [mutationPending, setMutationPending] = useState(false);

  const updateCategory = (id, field, value) => {
    setCategories((current) =>
      current.map((category) =>
        category.id === id ? { ...category, [field]: value } : category
      )
    );
  };

  const reset = () => {
    setPortfolioName('');
    setMonthlySip('');
    setTimePeriod('');
    setTimeUnit('years');
    setMethod('cagr');
    setCategories(createCategories());
    setEditingId(null);
    setResult(null);
  };

  const calculate = async () => {
    try {
      const name = portfolioName.trim();
      if (!name) throw new Error('Enter a portfolio name.');
      validateAllocation(categories);
      const projection = calculatePortfolioProjection({
        monthlySip,
        timePeriod,
        timeUnit,
        method,
        categories,
      });
      const portfolio = {
        name,
        monthlySip: projection.monthlySip,
        timePeriod: Number(timePeriod),
        timeUnit,
        durationMonths: projection.durationMonths,
        method,
        categories: projection.categories,
        totalInvested: projection.totalInvested,
        totalFutureValue: projection.totalFutureValue,
        totalGain: projection.totalGain,
      };

      if (editingId) {
        await updatePortfolio({ ...portfolio, id: editingId });
      } else {
        await addPortfolio(portfolio);
      }
      setResult(projection);
      setEditingId(null);
    } catch (error) {
      setResult(null);
      Alert.alert('Check portfolio inputs', error.message);
    }
  };

  const editPortfolio = (portfolio) => {
    setPortfolioName(portfolio.name);
    setMonthlySip(String(portfolio.monthlySip));
    setTimePeriod(String(portfolio.timePeriod));
    setTimeUnit(portfolio.timeUnit);
    setMethod(portfolio.method);
    setCategories(
      PORTFOLIO_CATEGORIES.map((category) => {
        const saved = portfolio.categories.find((item) => item.id === category.id);
        return {
          ...category,
          allocation: String(saved.allocation),
          expectedReturn: String(saved.expectedReturn),
          taxType: saved.taxType,
          taxRate: String(saved.taxRate),
        };
      })
    );
    setEditingId(portfolio.id);
    setResult(null);
  };

  const deletePortfolio = (portfolio) => {
    Alert.alert(
      'Remove portfolio',
      `Remove "${portfolio.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setMutationPending(true);
            await runMutationSafely(
              () => removePortfolio(portfolio.id),
              (error) => Alert.alert('Remove failed', error.message)
            );
            setMutationPending(false);
          },
        },
      ]
    );
  };

  const allocationTotal = categories.reduce(
    (total, category) => total + (Number(category.allocation) || 0),
    0
  );

  return (
    <Screen>
      <SectionTitle
        title="Portfolio Generation"
        subtitle="Create a monthly allocation and project category-wise growth."
      />
      <CalculatorNote>
        CAGR method converts annual return to a monthly rate: R/12. Annual
        compounding applies annual growth to each beginning-of-month contribution
        using the exact years remaining.
      </CalculatorNote>
      <CalculatorFormCard>
        <CalculatorField
          label="Portfolio name"
          value={portfolioName}
          onChangeText={setPortfolioName}
          placeholder="For example, Balanced plan"
          keyboardType="default"
        />
        <CalculatorField
          label="Monthly SIP amount (₹)"
          value={monthlySip}
          onChangeText={setMonthlySip}
        />
        <CalculatorField
          label="Investment duration"
          value={timePeriod}
          onChangeText={setTimePeriod}
        />
        <SegmentedControl
          options={[
            { label: 'Years', value: 'years' },
            { label: 'Months', value: 'months' },
          ]}
          value={timeUnit}
          onChange={setTimeUnit}
        />
        <SegmentedControl
          options={[
            { label: 'CAGR Monthly', value: 'cagr' },
            { label: 'Annual Compounding', value: 'annual' },
          ]}
          value={method}
          onChange={setMethod}
        />

        <Text style={styles.allocationLabel}>
          Allocation total: {allocationTotal.toFixed(2)}%
        </Text>
        {categories.map((category) => (
          <View key={category.id} style={styles.categoryCard}>
            <Text style={styles.categoryTitle}>{category.label}</Text>
            <Text style={styles.categoryDescription}>
              {category.description}
            </Text>
            <View style={styles.categoryInputs}>
              <CalculatorField
                label="Allocation (%)"
                value={category.allocation}
                onChangeText={(value) =>
                  updateCategory(category.id, 'allocation', value)
                }
                style={styles.categoryInputsField}
              />
              <CalculatorField
                label="Expected annual return (%)"
                value={category.expectedReturn}
                onChangeText={(value) =>
                  updateCategory(category.id, 'expectedReturn', value)
                }
                style={styles.categoryInputsField}
              />
            </View>
          </View>
        ))}

        <CalculatorActions
          onCalculate={calculate}
          onReset={reset}
          calculateLabel={editingId ? 'Update Portfolio' : 'Create Portfolio'}
        />
      </CalculatorFormCard>

      {result && (
        <ResultCard
          label="PORTFOLIO PROJECTION"
          value={formatCurrency(result.totalFutureValue)}
          rows={[
            {
              label: 'Total invested',
              value: formatCurrency(result.totalInvested),
            },
            {
              label: 'Estimated gain',
              value: formatCurrency(result.totalGain),
            },
            {
              label: 'Duration',
              value: `${result.durationMonths} months`,
            },
            {
              label: 'Monthly SIP',
              value: formatCurrency(result.monthlySip),
            },
          ]}
        />
      )}
      {result &&
        result.categories.map((category) => (
          <View key={category.id} style={styles.categoryResult}>
            <Text style={styles.categoryResultTitle}>{category.label}</Text>
            <Text style={styles.categoryResultCopy}>
              {category.allocation}% allocation ·{' '}
              {formatCurrency(category.monthlyInvestment)} / month ·{' '}
              {category.expectedReturn}% expected annual return
            </Text>
            <View style={styles.categoryResultRow}>
              <Text style={styles.categoryResultLabel}>Invested</Text>
              <Text style={styles.categoryResultValue}>
                {formatCurrency(category.invested)}
              </Text>
            </View>
            <View style={styles.categoryResultRow}>
              <Text style={styles.categoryResultLabel}>Future value</Text>
              <Text style={styles.categoryResultValue}>
                {formatCurrency(category.futureValue)}
              </Text>
            </View>
            <View style={styles.categoryResultRow}>
              <Text style={styles.categoryResultLabel}>Estimated gain</Text>
              <Text style={styles.categoryResultValue}>
                {formatCurrency(category.gain)}
              </Text>
            </View>
          </View>
        ))}

      <SectionTitle
        title="Saved Portfolios"
        subtitle="Portfolios are saved locally on this device with SQLite."
      />
      {portfolios.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No portfolios yet</Text>
          <Text style={styles.emptyCopy}>
            Create a portfolio above to view and manage its projection.
          </Text>
        </View>
      ) : (
        portfolios.map((portfolio) => (
          <View key={portfolio.id} style={styles.portfolioCard}>
            <Text style={styles.portfolioName}>{portfolio.name}</Text>
            <Text style={styles.portfolioCopy}>
              {formatCurrency(portfolio.monthlySip)} / month ·{' '}
              {portfolio.durationMonths} months · {portfolio.method}
            </Text>
            <Text style={styles.portfolioValue}>
              {formatCurrency(portfolio.totalFutureValue)}
            </Text>
            <View style={styles.cardActions}>
              <Pressable
                onPress={() => editPortfolio(portfolio)}
                style={styles.actionButton}>
                <Text style={styles.actionText}>Edit</Text>
              </Pressable>
              <Pressable
                onPress={() => deletePortfolio(portfolio)}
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
  allocationLabel: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10,
  },
  categoryCard: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  categoryTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  categoryDescription: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  categoryInputs: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  categoryInputsField: {
    flex: 1,
  },
  categoryResult: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginTop: 12,
  },
  categoryResultTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  categoryResultCopy: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
    marginBottom: 8,
  },
  categoryResultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 7,
  },
  categoryResultLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  categoryResultValue: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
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
  portfolioCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    marginBottom: 12,
  },
  portfolioName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  portfolioCopy: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  portfolioValue: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 10,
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
