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
  calculateCompoundInterest,
  formatCurrency,
} = require('../../utils/financial-calculators');

export default function CompoundInterestScreen() {
  const saveCalculation = useCalculationHistory();
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [timeUnit, setTimeUnit] = useState('years');
  const [frequency, setFrequency] = useState('annually');
  const [result, setResult] = useState(null);

  const calculate = async () => {
    try {
      const inputs = {
        principal,
        annualRate: rate,
        timePeriod,
        timeUnit,
        compoundingFrequency: frequency,
      };
      const calculation = await runCalculationWithHistory({
        calculate: () => calculateCompoundInterest(inputs),
        saveHistory: (calculation) =>
          saveCalculation({
            calculatorType: 'Compound Interest',
            mode: frequency,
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
    } catch (error) {
      setResult(null);
      Alert.alert('Check inputs', error.message);
    }
  };

  const reset = () => {
    setPrincipal('');
    setRate('');
    setTimePeriod('');
    setTimeUnit('years');
    setFrequency('annually');
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="Compound Interest"
        subtitle="Project growth when interest earns further interest."
      />
      <CalculatorNote>
        A = P × (1 + R/(100 × n))^(n × T), where n is the number of compounding
        periods per year.
      </CalculatorNote>
      <CalculatorFormCard>
        <CalculatorField
          label="Principal amount (₹)"
          value={principal}
          onChangeText={setPrincipal}
        />
        <CalculatorField
          label="Annual interest rate (%)"
          value={rate}
          onChangeText={setRate}
        />
        <CalculatorField
          label="Time period"
          value={timePeriod}
          onChangeText={setTimePeriod}
        />
        <SegmentedControl
          options={[
            { label: 'Years', value: 'years' },
            { label: 'Months', value: 'months' },
            { label: 'Days', value: 'days' },
          ]}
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
          label="FINAL AMOUNT"
          value={formatCurrency(result.total)}
          rows={[
            { label: 'Principal', value: formatCurrency(result.principal) },
            { label: 'Compound interest', value: formatCurrency(result.interest) },
          ]}
        />
      )}
    </Screen>
  );
}
