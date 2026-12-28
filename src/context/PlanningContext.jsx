import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
} from 'react';
const {
  initialPlanningState,
  planningReducer,
} = require('../utils/planning-state');

const PlanningContext = createContext(null);

export function PlanningProvider({ children }) {
  const [state, dispatch] = useReducer(planningReducer, initialPlanningState);
  const idCounter = useRef(0);

  const createId = useCallback((prefix) => {
    idCounter.current += 1;
    return `${prefix}-${Date.now()}-${idCounter.current}`;
  }, []);

  const addPurposeGoal = useCallback(
    (goal) => {
      const id = createId('purpose');
      dispatch({ type: 'ADD_PURPOSE_GOAL', payload: { ...goal, id } });
      return id;
    },
    [createId]
  );

  const updatePurposeGoal = useCallback((goal) => {
    dispatch({ type: 'UPDATE_PURPOSE_GOAL', payload: goal });
  }, []);

  const removePurposeGoal = useCallback((id) => {
    dispatch({ type: 'REMOVE_PURPOSE_GOAL', payload: { id } });
  }, []);

  const addSavingsGoal = useCallback(
    (goal) => {
      const id = createId('saving');
      dispatch({ type: 'ADD_SAVINGS_GOAL', payload: { ...goal, id } });
      return id;
    },
    [createId]
  );

  const updateSavingsGoal = useCallback((goal) => {
    dispatch({ type: 'UPDATE_SAVINGS_GOAL', payload: goal });
  }, []);

  const removeSavingsGoal = useCallback((id) => {
    dispatch({ type: 'REMOVE_SAVINGS_GOAL', payload: { id } });
  }, []);

  const updateSavingsGoalAmount = useCallback((id, currentSaved) => {
    dispatch({
      type: 'UPDATE_SAVINGS_AMOUNT',
      payload: { id, currentSaved },
    });
  }, []);

  const markSavingsGoalCompleted = useCallback((id) => {
    dispatch({ type: 'MARK_SAVINGS_COMPLETED', payload: { id } });
  }, []);

  const addPortfolio = useCallback(
    (portfolio) => {
      const id = createId('portfolio');
      dispatch({ type: 'ADD_PORTFOLIO', payload: { ...portfolio, id } });
      return id;
    },
    [createId]
  );

  const updatePortfolio = useCallback((portfolio) => {
    dispatch({ type: 'UPDATE_PORTFOLIO', payload: portfolio });
  }, []);

  const removePortfolio = useCallback((id) => {
    dispatch({ type: 'REMOVE_PORTFOLIO', payload: { id } });
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      addPurposeGoal,
      updatePurposeGoal,
      removePurposeGoal,
      addSavingsGoal,
      updateSavingsGoal,
      removeSavingsGoal,
      updateSavingsGoalAmount,
      markSavingsGoalCompleted,
      addPortfolio,
      updatePortfolio,
      removePortfolio,
    }),
    [
      state,
      addPurposeGoal,
      updatePurposeGoal,
      removePurposeGoal,
      addSavingsGoal,
      updateSavingsGoal,
      removeSavingsGoal,
      updateSavingsGoalAmount,
      markSavingsGoalCompleted,
      addPortfolio,
      updatePortfolio,
      removePortfolio,
    ]
  );

  return (
    <PlanningContext.Provider value={value}>
      {children}
    </PlanningContext.Provider>
  );
}

export function usePlanning() {
  const context = useContext(PlanningContext);
  if (!context) {
    throw new Error('usePlanning must be used inside PlanningProvider.');
  }
  return context;
}
