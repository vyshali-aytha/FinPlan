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
  calculateSimpleInterest,
  formatCurrency,
} = require('../../utils/financial-calculators');

export default function SimpleInterestScreen() {
  const saveCalculation = useCalculationHistory();
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [timeUnit, setTimeUnit] = useState('years');
  const [result, setResult] = useState(null);

  const calculate = async () => {
    try {
      const inputs = {
        principal,
        annualRate: rate,
        timePeriod,
        timeUnit,
      };
      const calculation = await runCalculationWithHistory({
        calculate: () => calculateSimpleInterest(inputs),
        saveHistory: (calculation) =>
          saveCalculation({
            calculatorType: 'Simple Interest',
            mode: 'Simple',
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
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="Simple Interest"
        subtitle="Calculate interest on the original principal."
      />
      <CalculatorNote>
        SI = (Principal × Annual Rate × Time) / 100. Months and days are converted
        to years using 12 months and 365 days.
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
        <CalculatorActions onCalculate={calculate} onReset={reset} />
      </CalculatorFormCard>

      {result && (
        <ResultCard
          label="TOTAL MATURITY AMOUNT"
          value={formatCurrency(result.total)}
          rows={[
            { label: 'Principal', value: formatCurrency(result.principal) },
            { label: 'Interest earned', value: formatCurrency(result.interest) },
          ]}
        />
      )}
    </Screen>
  );
}
