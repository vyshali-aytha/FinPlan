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
import { COLORS } from '../../constants/colors';
import { useCalculationHistory } from '../../hooks/use-calculation-history';
const {
  runCalculationWithHistory,
} = require('../../utils/phase6b-utils');

const {
  calculateCagr,
  calculateXirr,
  formatCurrency,
  formatPercent,
} = require('../../utils/financial-calculators');

export default function CagrXirrScreen() {
  const saveCalculation = useCalculationHistory();
  const [mode, setMode] = useState('cagr');
  const [initialValue, setInitialValue] = useState('');
  const [finalValue, setFinalValue] = useState('');
  const [years, setYears] = useState('');
  const [cashFlows, setCashFlows] = useState([
    { id: 1, date: '', amount: '' },
    { id: 2, date: '', amount: '' },
  ]);
  const [nextId, setNextId] = useState(3);
  const [result, setResult] = useState(null);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setResult(null);
  };

  const updateCashFlow = (id, field, value) => {
    setCashFlows((flows) =>
      flows.map((flow) => (flow.id === id ? { ...flow, [field]: value } : flow))
    );
  };

  const addCashFlow = () => {
    setCashFlows((flows) => [...flows, { id: nextId, date: '', amount: '' }]);
    setNextId((id) => id + 1);
  };

  const removeCashFlow = (id) => {
    if (cashFlows.length <= 2) return;
    setCashFlows((flows) => flows.filter((flow) => flow.id !== id));
  };

  const calculate = async () => {
    try {
      if (mode === 'cagr') {
        const inputs = {
          initialValue,
          finalValue,
          timePeriod: years,
        };
        const calculation = await runCalculationWithHistory({
          calculate: () => calculateCagr(inputs),
          saveHistory: (calculation) =>
            saveCalculation({
              calculatorType: 'CAGR & XIRR',
              mode: 'CAGR',
              inputs,
              result: calculation,
            }),
          onHistoryError: () =>
            Alert.alert(
              'Calculation complete',
              'The calculation succeeded, but history could not be saved.'
            ),
        });
        setResult(calculation);
      } else {
        const inputs = { cashFlows };
        const calculation = await runCalculationWithHistory({
          calculate: () => ({ xirr: calculateXirr(cashFlows) }),
          saveHistory: (calculation) =>
            saveCalculation({
              calculatorType: 'CAGR & XIRR',
              mode: 'XIRR',
              inputs,
              result: calculation,
            }),
          onHistoryError: () =>
            Alert.alert(
              'Calculation complete',
              'The calculation succeeded, but history could not be saved.'
            ),
        });
        setResult(calculation);
      }
    } catch (error) {
      setResult(null);
      Alert.alert('Check inputs', error.message);
    }
  };

  const reset = () => {
    setMode('cagr');
    setInitialValue('');
    setFinalValue('');
    setYears('');
    setCashFlows([
      { id: 1, date: '', amount: '' },
      { id: 2, date: '', amount: '' },
    ]);
    setNextId(3);
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="CAGR & XIRR"
        subtitle="Measure investment growth over time."
      />
      <CalculatorNote>
        XIRR uses actual calendar dates and a 365-day year. Use negative amounts
        for investments and positive amounts for withdrawals or final value.
      </CalculatorNote>
      <CalculatorFormCard>
        <SegmentedControl
          options={[
            { label: 'CAGR', value: 'cagr' },
            { label: 'XIRR', value: 'xirr' },
          ]}
          value={mode}
          onChange={changeMode}
        />

        {mode === 'cagr' ? (
          <>
            <CalculatorField
              label="Initial investment (₹)"
              value={initialValue}
              onChangeText={setInitialValue}
            />
            <CalculatorField
              label="Final investment value (₹)"
              value={finalValue}
              onChangeText={setFinalValue}
            />
            <CalculatorField
              label="Investment duration (years)"
              value={years}
              onChangeText={setYears}
            />
          </>
        ) : (
          <>
            {cashFlows.map((flow, index) => (
              <View key={flow.id} style={styles.flowCard}>
                <View style={styles.flowHeader}>
                  <Text style={styles.flowTitle}>Cash flow {index + 1}</Text>
                  {cashFlows.length > 2 && (
                    <Pressable
                      onPress={() => removeCashFlow(flow.id)}
                      style={styles.removeButton}>
                      <Text style={styles.removeText}>Remove</Text>
                    </Pressable>
                  )}
                </View>
                <CalculatorField
                  label="Date (YYYY-MM-DD)"
                  value={flow.date}
                  onChangeText={(value) => updateCashFlow(flow.id, 'date', value)}
                  placeholder="2026-01-15"
                  keyboardType="numbers-and-punctuation"
                />
                <CalculatorField
                  label="Amount (₹; negative for investment)"
                  value={flow.amount}
                  onChangeText={(value) => updateCashFlow(flow.id, 'amount', value)}
                />
              </View>
            ))}
            <Pressable onPress={addCashFlow} style={styles.addButton}>
              <Text style={styles.addText}>Add cash flow</Text>
            </Pressable>
          </>
        )}

        <CalculatorActions onCalculate={calculate} onReset={reset} />
      </CalculatorFormCard>

      {result && mode === 'cagr' && (
        <ResultCard
          label="CAGR"
          value={formatPercent(result.cagr)}
          rows={[
            { label: 'Initial value', value: formatCurrency(result.initial) },
            { label: 'Final value', value: formatCurrency(result.final) },
            { label: 'Total growth', value: formatCurrency(result.growth) },
          ]}
        />
      )}

      {result && mode === 'xirr' && (
        <ResultCard
          label="ANNUALIZED XIRR"
          value={formatPercent(result.xirr * 100)}
          rows={[]}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flowCard: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  flowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  flowTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  removeButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  removeText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  addButton: {
    borderColor: COLORS.primary,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    marginBottom: 14,
  },
  addText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
