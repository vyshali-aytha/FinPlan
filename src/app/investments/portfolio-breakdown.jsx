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
  calculatePortfolioTaxBreakdown,
} = require('../../utils/portfolio-calculators');
const { formatCurrency } = require('../../utils/financial-calculators');
const {
  validateTaxRate,
} = require('../../utils/phase6c-utils');

const taxOptions = [
  { label: 'STCG', value: 'STCG' },
  { label: 'LTCG', value: 'LTCG' },
  { label: 'Annual Income Tax', value: 'Annual Income Tax' },
  { label: 'No tax estimate', value: 'No tax estimate' },
];

export default function PortfolioBreakdownScreen() {
  const { portfolios, updatePortfolio } = usePlanning();
  const [selectedId, setSelectedId] = useState(portfolios[0]?.id || null);
  const [taxSettings, setTaxSettings] = useState({});
  const [breakdown, setBreakdown] = useState(null);

  const selectPortfolio = (portfolio) => {
    setSelectedId(portfolio.id);
    const settings = {};
    portfolio.categories.forEach((category) => {
      settings[category.id] = {
        taxType: category.taxType,
        taxRate: String(category.taxRate),
      };
    });
    setTaxSettings(settings);
    setBreakdown(null);
  };

  const updateTaxSetting = (id, field, value) => {
    setTaxSettings((current) => ({
      ...current,
      [id]: {
        ...current[id],
        [field]: value,
      },
    }));
  };

  const calculate = async () => {
    try {
      const portfolio = portfolios.find((item) => item.id === selectedId);
      if (!portfolio) throw new Error('Select a portfolio.');

      const categories = portfolio.categories.map((category) => {
        const setting = taxSettings[category.id] || {
          taxType: category.taxType,
          taxRate: String(category.taxRate),
        };
        if (setting.taxType !== 'No tax estimate') {
          const taxRate = validateTaxRate(
            setting.taxRate,
            category.label
          );
          return { ...category, taxType: setting.taxType, taxRate };
        }
        return { ...category, taxType: setting.taxType, taxRate: 0 };
      });
      const result = calculatePortfolioTaxBreakdown({
        ...portfolio,
        categories,
      });
      await updatePortfolio({
        ...portfolio,
        categories,
        totalTax: result.totalTax,
        postTaxValue: result.postTaxValue,
      });
      setBreakdown(result);
    } catch (error) {
      setBreakdown(null);
      Alert.alert('Check tax assumptions', error.message);
    }
  };

  const selectedPortfolio = portfolios.find(
    (portfolio) => portfolio.id === selectedId
  );

  return (
    <Screen>
      <SectionTitle
        title="Portfolio Breakdown"
        subtitle="Review category projections and simplified tax assumptions."
      />
      <CalculatorNote>
        Tax estimates use only the assumptions you select. Positive gains are
        taxed; losses receive no negative tax. These are simplified estimates,
        not actual tax liability calculations.
      </CalculatorNote>

      {portfolios.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No portfolios to review</Text>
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
                onPress={() => selectPortfolio(portfolio)}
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

          {selectedPortfolio && (
            <>
              {selectedPortfolio.categories.map((category) => {
                const setting = taxSettings[category.id] || {
                  taxType: category.taxType,
                  taxRate: String(category.taxRate),
                };
                return (
                  <View key={category.id} style={styles.categoryCard}>
                    <Text style={styles.categoryTitle}>{category.label}</Text>
                    <Text style={styles.categoryCopy}>
                      {category.allocation}% allocation ·{' '}
                      {formatCurrency(category.monthlyInvestment)} / month ·{' '}
                      {category.expectedReturn}% expected annual return
                    </Text>
                    <OptionGrid
                      options={taxOptions}
                      value={setting.taxType}
                      onChange={(value) =>
                        updateTaxSetting(category.id, 'taxType', value)
                      }
                    />
                    {setting.taxType !== 'No tax estimate' && (
                      <CalculatorField
                        label="Assumed tax rate (%)"
                        value={setting.taxRate}
                        onChangeText={(value) =>
                          updateTaxSetting(category.id, 'taxRate', value)
                        }
                      />
                    )}
                  </View>
                );
              })}
              <Pressable onPress={calculate} style={styles.calculateButton}>
                <Text style={styles.calculateText}>Calculate Tax Breakdown</Text>
              </Pressable>
            </>
          )}
        </>
      )}

      {breakdown && (
        <>
          <ResultCard
            label="PORTFOLIO TOTALS"
            value={formatCurrency(breakdown.totalFutureValue)}
            rows={[
              {
                label: 'Total invested',
                value: formatCurrency(breakdown.totalInvested),
              },
              {
                label: 'Estimated gains',
                value: formatCurrency(breakdown.totalGain),
              },
              {
                label: 'Estimated tax',
                value: formatCurrency(breakdown.totalTax),
              },
              {
                label: 'Post-tax value',
                value: formatCurrency(breakdown.postTaxValue),
              },
            ]}
          />
          {breakdown.categories.map((category) => (
            <View key={category.id} style={styles.resultCard}>
              <Text style={styles.resultTitle}>{category.label}</Text>
              <Text style={styles.resultText}>
                {category.allocation}% · {category.taxType} ·{' '}
                {category.taxRate}% assumed tax
              </Text>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Invested</Text>
                <Text style={styles.resultValue}>
                  {formatCurrency(category.invested)}
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Projected value</Text>
                <Text style={styles.resultValue}>
                  {formatCurrency(category.futureValue)}
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Gain</Text>
                <Text style={styles.resultValue}>
                  {formatCurrency(category.gain)}
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Estimated tax</Text>
                <Text style={styles.resultValue}>
                  {formatCurrency(category.tax)}
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Post-tax value</Text>
                <Text style={styles.resultValue}>
                  {formatCurrency(category.postTaxValue)}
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
  categoryCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
  },
  categoryTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  categoryCopy: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
    marginBottom: 12,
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
  resultCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginTop: 12,
  },
  resultTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  resultText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 4,
    marginBottom: 10,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 7,
  },
  resultLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  resultValue: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
  },
});
