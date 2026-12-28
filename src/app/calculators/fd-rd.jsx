import { useState } from 'react';
import { Alert } from 'react-native';
import CalculatorActions from '../../components/calculator/CalculatorActions';
import CalculatorField from '../../components/calculator/CalculatorField';
import CalculatorFormCard from '../../components/calculator/CalculatorFormCard';
import CalculatorNote from '../../components/calculator/CalculatorNote';
import ResultCard from '../../components/calculator/ResultCard';
import SegmentedControl from '../../components/calculator/SegmentedControl';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { useCalculationHistory } from '../../hooks/use-calculation-history';
const {
  runCalculationWithHistory,
} = require('../../utils/phase6b-utils');

const {
  calculateFd,
  calculateRd,
  formatCurrency,
} = require('../../utils/financial-calculators');

export default function FdRdScreen() {
  const saveCalculation = useCalculationHistory();
  const [mode, setMode] = useState('fd');
  const [deposit, setDeposit] = useState('');
  const [monthlyDeposit, setMonthlyDeposit] = useState('');
  const [rate, setRate] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [timeUnit, setTimeUnit] = useState('years');
  const [frequency, setFrequency] = useState('quarterly');
  const [result, setResult] = useState(null);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setTimeUnit('years');
    setResult(null);
  };

  const calculate = async () => {
    try {
      if (mode === 'fd') {
        const inputs = {
          deposit,
          annualRate: rate,
          timePeriod,
          timeUnit,
          compoundingFrequency: frequency,
        };
        const calculation = await runCalculationWithHistory({
          calculate: () => calculateFd(inputs),
          saveHistory: (calculation) =>
            saveCalculation({
              calculatorType: 'FD & RD',
              mode: 'Fixed Deposit',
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
        const inputs = {
          monthlyDeposit,
          annualRate: rate,
          timePeriod,
          timeUnit,
          compoundingFrequency: frequency,
        };
        const calculation = await runCalculationWithHistory({
          calculate: () => calculateRd(inputs),
          saveHistory: (calculation) =>
            saveCalculation({
              calculatorType: 'FD & RD',
              mode: 'Recurring Deposit',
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
    setMode('fd');
    setDeposit('');
    setMonthlyDeposit('');
    setRate('');
    setTimePeriod('');
    setTimeUnit('years');
    setFrequency('quarterly');
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="FD & RD"
        subtitle="Calculate maturity for fixed and recurring deposits."
      />
      <CalculatorNote>
        FD uses standard compounding. RD uses beginning-of-month deposits and
        converts the selected compounding frequency to an effective monthly rate.
      </CalculatorNote>
      <CalculatorFormCard>
        <SegmentedControl
          options={[
            { label: 'Fixed Deposit', value: 'fd' },
            { label: 'Recurring Deposit', value: 'rd' },
          ]}
          value={mode}
          onChange={changeMode}
        />

        {mode === 'fd' ? (
          <CalculatorField
            label="Deposit amount (₹)"
            value={deposit}
            onChangeText={setDeposit}
          />
        ) : (
          <CalculatorField
            label="Monthly deposit (₹)"
            value={monthlyDeposit}
            onChangeText={setMonthlyDeposit}
          />
        )}

        <CalculatorField
          label="Annual interest rate (%)"
          value={rate}
          onChangeText={setRate}
        />
        <CalculatorField
          label="Tenure"
          value={timePeriod}
          onChangeText={setTimePeriod}
        />
        <SegmentedControl
          options={
            mode === 'fd'
              ? [
                  { label: 'Years', value: 'years' },
                  { label: 'Months', value: 'months' },
                  { label: 'Days', value: 'days' },
                ]
              : [
                  { label: 'Years', value: 'years' },
                  { label: 'Months', value: 'months' },
                ]
          }
          value={timeUnit}
          onChange={setTimeUnit}
        />
        <SegmentedControl
          options={[
            { label: 'Annual', value: 'annually' },
            { label: 'Half-year', value: 'half-yearly' },
            { label: 'Quarter', value: 'quarterly' },
            { label: 'Monthly', value: 'monthly' },
            { label: 'Daily', value: 'daily' },
          ]}
          value={frequency}
          onChange={setFrequency}
        />
        <CalculatorActions onCalculate={calculate} onReset={reset} />
      </CalculatorFormCard>

      {result && (
        <ResultCard
          label="MATURITY AMOUNT"
          value={formatCurrency(result.total)}
          rows={[
            {
              label: mode === 'fd' ? 'Principal' : 'Total deposited',
              value: formatCurrency(result.principal ?? result.invested),
            },
            { label: 'Interest earned', value: formatCurrency(result.interest) },
          ]}
        />
      )}
    </Screen>
  );
}
