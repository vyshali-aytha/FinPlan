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
  calculateSip,
  calculateLumpsum,
  formatCurrency,
} = require('../../utils/financial-calculators');

export default function SipLumpsumScreen() {
  const saveCalculation = useCalculationHistory();
  const [mode, setMode] = useState('sip');
  const [monthlyInvestment, setMonthlyInvestment] = useState('');
  const [initialInvestment, setInitialInvestment] = useState('');
  const [annualReturn, setAnnualReturn] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [timeUnit, setTimeUnit] = useState('years');
  const [result, setResult] = useState(null);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setTimeUnit('years');
    setResult(null);
  };

  const calculate = async () => {
    try {
      if (mode === 'sip') {
        const inputs = {
          monthlyInvestment,
          annualReturn,
          timePeriod,
          timeUnit,
        };
        const calculation = await runCalculationWithHistory({
          calculate: () => calculateSip(inputs),
          saveHistory: (calculation) =>
            saveCalculation({
              calculatorType: 'SIP & Lumpsum',
              mode: 'SIP',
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
          principal: initialInvestment,
          annualReturn,
          timePeriod,
          timeUnit,
        };
        const calculation = await runCalculationWithHistory({
          calculate: () => calculateLumpsum(inputs),
          saveHistory: (calculation) =>
            saveCalculation({
              calculatorType: 'SIP & Lumpsum',
              mode: 'Lumpsum',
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
    setMode('sip');
    setMonthlyInvestment('');
    setInitialInvestment('');
    setAnnualReturn('');
    setTimePeriod('');
    setTimeUnit('years');
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="SIP & Lumpsum"
        subtitle="Estimate investment growth for recurring or one-time deposits."
      />
      <CalculatorNote>
        SIP uses beginning-of-month contributions. Monthly rate = annual return /
        12. FV = payment × (((1+r)^n−1)/r) × (1+r).
      </CalculatorNote>
      <CalculatorFormCard>
        <SegmentedControl
          options={[
            { label: 'SIP', value: 'sip' },
            { label: 'Lumpsum', value: 'lumpsum' },
          ]}
          value={mode}
          onChange={changeMode}
        />

        {mode === 'sip' ? (
          <CalculatorField
            label="Monthly investment (₹)"
            value={monthlyInvestment}
            onChangeText={setMonthlyInvestment}
          />
        ) : (
          <CalculatorField
            label="Initial investment (₹)"
            value={initialInvestment}
            onChangeText={setInitialInvestment}
          />
        )}

        <CalculatorField
          label="Expected annual return (%)"
          value={annualReturn}
          onChangeText={setAnnualReturn}
        />
        <CalculatorField
          label="Investment duration"
          value={timePeriod}
          onChangeText={setTimePeriod}
        />
        <SegmentedControl
          options={
            mode === 'sip'
              ? [
                  { label: 'Years', value: 'years' },
                  { label: 'Months', value: 'months' },
                ]
              : [
                  { label: 'Years', value: 'years' },
                  { label: 'Months', value: 'months' },
                  { label: 'Days', value: 'days' },
                ]
          }
          value={timeUnit}
          onChange={setTimeUnit}
        />
        <CalculatorActions onCalculate={calculate} onReset={reset} />
      </CalculatorFormCard>

      {result && (
        <ResultCard
          label="FUTURE VALUE"
          value={formatCurrency(result.total)}
          rows={[
            {
              label: mode === 'sip' ? 'Total invested' : 'Invested amount',
              value: formatCurrency(result.invested ?? result.principal),
            },
            {
              label: 'Estimated returns',
              value: formatCurrency(result.interest),
            },
          ]}
        />
      )}
    </Screen>
  );
}
