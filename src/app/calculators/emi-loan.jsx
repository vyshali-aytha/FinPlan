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
  calculateEmi,
  formatCurrency,
} = require('../../utils/financial-calculators');

export default function EmiLoanScreen() {
  const saveCalculation = useCalculationHistory();
  const [loanAmount, setLoanAmount] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [timeUnit, setTimeUnit] = useState('years');
  const [result, setResult] = useState(null);

  const calculate = async () => {
    try {
      const inputs = {
        loanAmount,
        annualRate,
        timePeriod,
        timeUnit,
      };
      const calculation = await runCalculationWithHistory({
        calculate: () => calculateEmi(inputs),
        saveHistory: (calculation) =>
          saveCalculation({
            calculatorType: 'EMI & Loan',
            mode: 'EMI',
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
    setLoanAmount('');
    setAnnualRate('');
    setTimePeriod('');
    setTimeUnit('years');
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="EMI & Loan"
        subtitle="Calculate monthly loan instalments and repayment totals."
      />
      <CalculatorNote>
        EMI = P × r × (1+r)^n / ((1+r)^n−1), where r is the monthly rate and n
        is the number of monthly instalments. Zero-interest loans use P/n.
      </CalculatorNote>
      <CalculatorFormCard>
        <CalculatorField
          label="Loan amount (₹)"
          value={loanAmount}
          onChangeText={setLoanAmount}
        />
        <CalculatorField
          label="Annual interest rate (%)"
          value={annualRate}
          onChangeText={setAnnualRate}
        />
        <CalculatorField
          label="Loan tenure"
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
        <CalculatorActions onCalculate={calculate} onReset={reset} />
      </CalculatorFormCard>

      {result && (
        <ResultCard
          label="MONTHLY EMI"
          value={formatCurrency(result.emi)}
          rows={[
            { label: 'Principal', value: formatCurrency(result.principal) },
            { label: 'Total payable', value: formatCurrency(result.total) },
            { label: 'Total interest', value: formatCurrency(result.interest) },
          ]}
        />
      )}
    </Screen>
  );
}
