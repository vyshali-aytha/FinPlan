import { useState } from 'react';
import { Alert } from 'react-native';
import CalculatorActions from '../../components/calculator/CalculatorActions';
import CalculatorField from '../../components/calculator/CalculatorField';
import CalculatorFormCard from '../../components/calculator/CalculatorFormCard';
import CalculatorNote from '../../components/calculator/CalculatorNote';
import ResultCard from '../../components/calculator/ResultCard';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { usePlanning } from '../../context/PlanningContext';

const {
  calculateRetirementPlan,
  formatCurrency,
} = require('../../utils/financial-calculators');

export default function RetirementScreen() {
  const { retirementPlan, saveRetirementPlan } = usePlanning();
  const [currentAge, setCurrentAge] = useState(
    retirementPlan ? String(retirementPlan.currentAge) : ''
  );
  const [retirementAge, setRetirementAge] = useState(
    retirementPlan ? String(retirementPlan.retirementAge) : ''
  );
  const [monthlyExpenses, setMonthlyExpenses] = useState(
    retirementPlan ? String(retirementPlan.currentMonthlyExpenses) : ''
  );
  const [inflationRate, setInflationRate] = useState(
    retirementPlan ? String(retirementPlan.annualInflationRate) : ''
  );
  const [preRetirementReturn, setPreRetirementReturn] = useState(
    retirementPlan
      ? String(retirementPlan.preRetirementAnnualReturn)
      : ''
  );
  const [postRetirementReturn, setPostRetirementReturn] = useState(
    retirementPlan
      ? String(retirementPlan.postRetirementAnnualReturn)
      : ''
  );
  const [retirementDuration, setRetirementDuration] = useState(
    retirementPlan ? String(retirementPlan.retirementDuration) : ''
  );
  const [currentSavings, setCurrentSavings] = useState(
    retirementPlan
      ? String(retirementPlan.currentRetirementSavings)
      : ''
  );
  const [monthlyInvestment, setMonthlyInvestment] = useState(
    retirementPlan
      ? String(retirementPlan.plannedMonthlyRetirementInvestment)
      : ''
  );
  const [result, setResult] = useState(
    retirementPlan ? retirementPlan.result : null
  );

  const calculate = async () => {
    try {
      const inputs = {
        currentAge,
        retirementAge,
        currentMonthlyExpenses: monthlyExpenses,
        annualInflationRate: inflationRate,
        preRetirementAnnualReturn: preRetirementReturn,
        postRetirementAnnualReturn: postRetirementReturn,
        retirementDuration,
        currentRetirementSavings: currentSavings,
        plannedMonthlyRetirementInvestment: monthlyInvestment,
      };
      const calculation = calculateRetirementPlan(inputs);
      setResult(calculation);
      await saveRetirementPlan({
        ...inputs,
        result: calculation,
        calculationDate: new Date().toISOString(),
      });
    } catch (error) {
      setResult(null);
      Alert.alert('Check inputs', error.message);
    }
  };

  const reset = () => {
    setCurrentAge('');
    setRetirementAge('');
    setMonthlyExpenses('');
    setInflationRate('');
    setPreRetirementReturn('');
    setPostRetirementReturn('');
    setRetirementDuration('');
    setCurrentSavings('');
    setMonthlyInvestment('');
    setResult(null);
  };

  return (
    <Screen>
      <SectionTitle
        title="Retirement Planning"
        subtitle="Estimate the corpus and savings needed for retirement."
      />
      <CalculatorNote>
        Expenses grow annually with inflation. Returns remain constant for
        estimation. The corpus uses a growing annuity and is not a guaranteed
        retirement requirement or investment advice.
      </CalculatorNote>
      <CalculatorFormCard>
        <CalculatorField
          label="Current age"
          value={currentAge}
          onChangeText={setCurrentAge}
          keyboardType="number-pad"
        />
        <CalculatorField
          label="Expected retirement age"
          value={retirementAge}
          onChangeText={setRetirementAge}
          keyboardType="number-pad"
        />
        <CalculatorField
          label="Current monthly household expenses (₹)"
          value={monthlyExpenses}
          onChangeText={setMonthlyExpenses}
        />
        <CalculatorField
          label="Expected annual inflation rate (%)"
          value={inflationRate}
          onChangeText={setInflationRate}
        />
        <CalculatorField
          label="Expected annual return before retirement (%)"
          value={preRetirementReturn}
          onChangeText={setPreRetirementReturn}
        />
        <CalculatorField
          label="Expected annual return during retirement (%)"
          value={postRetirementReturn}
          onChangeText={setPostRetirementReturn}
        />
        <CalculatorField
          label="Expected retirement duration (years)"
          value={retirementDuration}
          onChangeText={setRetirementDuration}
        />
        <CalculatorField
          label="Current retirement savings (₹)"
          value={currentSavings}
          onChangeText={setCurrentSavings}
        />
        <CalculatorField
          label="Planned monthly retirement investment (₹)"
          value={monthlyInvestment}
          onChangeText={setMonthlyInvestment}
        />
        <CalculatorActions onCalculate={calculate} onReset={reset} />
      </CalculatorFormCard>

      {result && (
        <>
          <ResultCard
            label="REQUIRED RETIREMENT CORPUS"
            value={formatCurrency(result.requiredCorpus)}
            rows={[
              {
                label: 'Monthly expenses at retirement',
                value: formatCurrency(result.monthlyExpenseAtRetirement),
              },
              {
                label: 'Annual expenses at retirement',
                value: formatCurrency(result.annualExpenseAtRetirement),
              },
              {
                label: 'Years until retirement',
                value: String(result.yearsUntilRetirement),
              },
            ]}
          />
          <ResultCard
            label="PROJECTED RETIREMENT SAVINGS"
            value={formatCurrency(result.totalProjectedSavings)}
            rows={[
              {
                label: 'Current savings projection',
                value: formatCurrency(result.currentSavingsFutureValue),
              },
              {
                label: 'Monthly investments projection',
                value: formatCurrency(result.monthlyContributionsFutureValue),
              },
              {
                label:
                  result.status === 'surplus'
                    ? 'Estimated surplus'
                    : 'Estimated shortfall',
                value: formatCurrency(Math.abs(result.surplusOrShortfall)),
              },
              {
                label: 'Required monthly investment',
                value: formatCurrency(result.requiredMonthlyInvestment),
              },
            ]}
          />
        </>
      )}
    </Screen>
  );
}
