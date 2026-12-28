import { usePlanning } from '../context/PlanningContext';

export function useCalculationHistory() {
  const { addCalculationHistory } = usePlanning();

  return async ({ calculatorType, mode, inputs, result }) => {
    await addCalculationHistory({
      calculatorType,
      mode,
      inputs,
      result,
    });
  };
}
