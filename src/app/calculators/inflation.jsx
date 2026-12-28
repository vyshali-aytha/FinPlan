import { useState } from 'react';
import { Alert } from 'react-native';
import CalculatorActions from '../../components/calculator/CalculatorActions';
import CalculatorField from '../../components/calculator/CalculatorField';
import CalculatorFormCard from '../../components/calculator/CalculatorFormCard';
import CalculatorNote from '../../components/calculator/CalculatorNote';
import ResultCard from '../../components/calculator/ResultCard';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { useCalculationHistory } from '../../hooks/use-calculation-history';
const {
  runCalculationWithHistory,
} = require('../../utils/phase6b-utils');

const {
  calculateInflation,
  formatCurrency,
} = require('../../utils/financial-calculators');

export default function InflationScreen() {
  const saveCalculation = useCalculationHistory();
  const [currentCost, setCurrentCost] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [result, setResult] = useState(null);

  const calculate = async () => {
    try {
      const inputs = { currentCost, annualRate, years };
      const calculation = await runCalculationWithHistory({
        calculate: () => calculateInflation(inputs),
        saveHistory: (calculation) =>
          saveCalculation({
            calculatorType: 'Inflation',
            mode: 'Inflation',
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
    setCurrentCost('');
    setAnnualRate('');
    setYears('');
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="Inflation"
        subtitle="Estimate how a current cost may change over time."
      />
      <CalculatorNote>
        Future Cost = Current Cost × (1 + Inflation Rate/100)^Years.
      </CalculatorNote>
      <CalculatorFormCard>
        <CalculatorField
          label="Current cost (₹)"
          value={currentCost}
          onChangeText={setCurrentCost}
        />
        <CalculatorField
          label="Annual inflation rate (%)"
          value={annualRate}
          onChangeText={setAnnualRate}
        />
        <CalculatorField
          label="Number of years"
          value={years}
          onChangeText={setYears}
        />
        <CalculatorActions onCalculate={calculate} onReset={reset} />
      </CalculatorFormCard>

      {result && (
        <ResultCard
          label="FUTURE ESTIMATED COST"
          value={formatCurrency(result.futureCost)}
          rows={[
            { label: 'Current cost', value: formatCurrency(result.currentCost) },
            {
              label: 'Additional amount required',
              value: formatCurrency(result.additional),
            },
          ]}
        />
      )}
    </Screen>
  );
}
