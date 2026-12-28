import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { createBackupData, restoreBackupData } from '../database/backup';
import {
  exportBackupFile,
  pickBackupFile,
} from '../database/backup-files';
import {
  clearAllData,
  clearCalculationHistory,
  deleteCalculationHistory,
  deleteInvestmentSchedule,
  deleteObligation,
  deletePortfolio,
  deletePurposeGoal,
  deleteSavingsGoal,
  getCalculationHistory,
  getDatabaseInfo,
  getInvestmentSchedules,
  getObligations,
  getPortfolios,
  getPurposeGoals,
  getRetirementPlan,
  getSavingsGoals,
  insertCalculationHistory,
  insertInvestmentSchedule,
  insertObligation,
  insertPortfolio,
  insertPurposeGoal,
  insertSavingsGoal,
  updateObligation,
  updateObligationStatus,
  updatePortfolio,
  updatePurposeGoal,
  updateSavingsGoal,
  upsertRetirementPlan,
} from '../database/repositories';
import { calculatePortfolioProjection } from '../utils/portfolio-calculators';
const {
  initialPlanningState,
  planningReducer,
} = require('../utils/planning-state');

const PlanningContext = createContext(null);

function nowIso() {
  return new Date().toISOString();
}

export function PlanningProvider({ children }) {
  const db = useSQLiteContext();
  const [state, dispatch] = useReducer(planningReducer, initialPlanningState);
  const [isLoading, setIsLoading] = useState(true);
  const [databaseError, setDatabaseError] = useState(null);
  const [databaseInfo, setDatabaseInfo] = useState(null);
  const idCounter = useRef(0);

  const createId = useCallback((prefix) => {
    idCounter.current += 1;
    return `${prefix}-${Date.now()}-${idCounter.current}`;
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        purposeGoals,
        savingsGoals,
        retirementPlan,
        portfolios,
        schedules,
        obligations,
        calculationHistory,
        info,
      ] = await Promise.all([
        getPurposeGoals(db),
        getSavingsGoals(db),
        getRetirementPlan(db),
        getPortfolios(db),
        getInvestmentSchedules(db),
        getObligations(db),
        getCalculationHistory(db),
        getDatabaseInfo(db),
      ]);

      const hydratedPortfolios = portfolios.map((portfolio) => {
        const projection = calculatePortfolioProjection({
          monthlySip: portfolio.monthlySip,
          timePeriod: portfolio.durationMonths,
          timeUnit: 'months',
          method: portfolio.method,
          categories: portfolio.categories,
        });
        return {
          ...portfolio,
          categories: projection.categories,
          totalInvested: projection.totalInvested,
          totalFutureValue: projection.totalFutureValue,
          totalGain: projection.totalGain,
        };
      });

      dispatch({
        type: 'HYDRATE',
        payload: {
          purposeGoals,
          savingsGoals,
          retirementPlan,
          portfolios: hydratedPortfolios,
          schedules,
          obligations,
          calculationHistory,
        },
      });
      setDatabaseInfo(info);
      setDatabaseError(null);
    } catch (error) {
      setDatabaseError(error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [db]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData().catch(() => {});
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  useEffect(() => {
    if (databaseError) {
      Alert.alert('Database error', databaseError);
    }
  }, [databaseError]);

  const runMutation = useCallback(async (operation) => {
    try {
      const result = await operation();
      setDatabaseError(null);
      return result;
    } catch (error) {
      setDatabaseError(error.message);
      throw error;
    }
  }, []);

  const addPurposeGoal = useCallback(
    (goal) =>
      runMutation(async () => {
        const now = nowIso();
        const record = {
          ...goal,
          id: createId('purpose'),
          createdAt: now,
          updatedAt: now,
        };
        await insertPurposeGoal(db, record);
        dispatch({ type: 'ADD_PURPOSE_GOAL', payload: record });
        return record.id;
      }),
    [createId, db, runMutation]
  );

  const updatePurposeGoalRecord = useCallback(
    (goal) =>
      runMutation(async () => {
        const existing = state.purposeGoals.find((item) => item.id === goal.id);
        const record = {
          ...goal,
          createdAt: existing?.createdAt || nowIso(),
          updatedAt: nowIso(),
        };
        await updatePurposeGoal(db, record);
        dispatch({ type: 'UPDATE_PURPOSE_GOAL', payload: record });
      }),
    [db, runMutation, state.purposeGoals]
  );

  const removePurposeGoalRecord = useCallback(
    (id) =>
      runMutation(async () => {
        await deletePurposeGoal(db, id);
        dispatch({ type: 'REMOVE_PURPOSE_GOAL', payload: { id } });
      }),
    [db, runMutation]
  );

  const addSavingsGoal = useCallback(
    (goal) =>
      runMutation(async () => {
        const now = nowIso();
        const record = {
          ...goal,
          id: createId('saving'),
          createdAt: now,
          updatedAt: now,
        };
        await insertSavingsGoal(db, record);
        dispatch({ type: 'ADD_SAVINGS_GOAL', payload: record });
        return record.id;
      }),
    [createId, db, runMutation]
  );

  const updateSavingsGoalRecord = useCallback(
    (goal) =>
      runMutation(async () => {
        const existing = state.savingsGoals.find((item) => item.id === goal.id);
        const record = {
          ...goal,
          createdAt: existing?.createdAt || nowIso(),
          updatedAt: nowIso(),
          completed:
            goal.completed ||
            goal.currentSaved >= goal.targetAmount,
        };
        await updateSavingsGoal(db, record);
        dispatch({ type: 'UPDATE_SAVINGS_GOAL', payload: record });
      }),
    [db, runMutation, state.savingsGoals]
  );

  const removeSavingsGoalRecord = useCallback(
    (id) =>
      runMutation(async () => {
        await deleteSavingsGoal(db, id);
        dispatch({ type: 'REMOVE_SAVINGS_GOAL', payload: { id } });
      }),
    [db, runMutation]
  );

  const updateSavingsGoalAmount = useCallback(
    (id, currentSaved) =>
      runMutation(async () => {
        const existing = state.savingsGoals.find((item) => item.id === id);
        if (!existing) throw new Error('Savings goal was not found.');
        const record = {
          ...existing,
          currentSaved,
          completed: currentSaved >= existing.targetAmount,
          updatedAt: nowIso(),
        };
        await updateSavingsGoal(db, record);
        dispatch({ type: 'UPDATE_SAVINGS_AMOUNT', payload: record });
      }),
    [db, runMutation, state.savingsGoals]
  );

  const markSavingsGoalCompleted = useCallback(
    (id) =>
      runMutation(async () => {
        const existing = state.savingsGoals.find((item) => item.id === id);
        if (!existing) throw new Error('Savings goal was not found.');
        const record = {
          ...existing,
          completed: true,
          updatedAt: nowIso(),
        };
        await updateSavingsGoal(db, record);
        dispatch({ type: 'MARK_SAVINGS_COMPLETED', payload: { id } });
      }),
    [db, runMutation, state.savingsGoals]
  );

  const saveRetirementPlan = useCallback(
    (plan) =>
      runMutation(async () => {
        const now = nowIso();
        const record = {
          ...plan,
          createdAt: state.retirementPlan?.createdAt || now,
          updatedAt: now,
        };
        await upsertRetirementPlan(db, record);
        dispatch({ type: 'SET_RETIREMENT_PLAN', payload: record });
      }),
    [db, runMutation, state.retirementPlan]
  );

  const addPortfolio = useCallback(
    (portfolio) =>
      runMutation(async () => {
        const now = nowIso();
        const record = {
          ...portfolio,
          id: createId('portfolio'),
          createdAt: now,
          updatedAt: now,
        };
        await insertPortfolio(db, record);
        dispatch({ type: 'ADD_PORTFOLIO', payload: record });
        return record.id;
      }),
    [createId, db, runMutation]
  );

  const updatePortfolioRecord = useCallback(
    (portfolio) =>
      runMutation(async () => {
        const existing = state.portfolios.find(
          (item) => item.id === portfolio.id
        );
        const record = {
          ...portfolio,
          createdAt: existing?.createdAt || nowIso(),
          updatedAt: nowIso(),
        };
        await updatePortfolio(db, record);
        dispatch({ type: 'UPDATE_PORTFOLIO', payload: record });
      }),
    [db, runMutation, state.portfolios]
  );

  const removePortfolioRecord = useCallback(
    (id) =>
      runMutation(async () => {
        await deletePortfolio(db, id);
        dispatch({ type: 'REMOVE_PORTFOLIO', payload: { id } });
      }),
    [db, runMutation]
  );

  const addSchedule = useCallback(
    (schedule) =>
      runMutation(async () => {
        const record = {
          ...schedule,
          id: createId('schedule'),
          createdAt: nowIso(),
        };
        await insertInvestmentSchedule(db, record);
        dispatch({ type: 'ADD_SCHEDULE', payload: record });
      }),
    [createId, db, runMutation]
  );

  const removeSchedule = useCallback(
    (id) =>
      runMutation(async () => {
        await deleteInvestmentSchedule(db, id);
        dispatch({ type: 'REMOVE_SCHEDULE', payload: { id } });
      }),
    [db, runMutation]
  );

  const addObligation = useCallback(
    (obligation) =>
      runMutation(async () => {
        const now = nowIso();
        const record = {
          ...obligation,
          id: createId('obligation'),
          createdAt: now,
          updatedAt: now,
        };
        await insertObligation(db, record);
        dispatch({ type: 'ADD_OBLIGATION', payload: record });
      }),
    [createId, db, runMutation]
  );

  const updateObligationRecord = useCallback(
    (obligation) =>
      runMutation(async () => {
        const existing = state.obligations.find(
          (item) => item.id === obligation.id
        );
        const record = {
          ...obligation,
          createdAt: existing?.createdAt || nowIso(),
          updatedAt: nowIso(),
        };
        await updateObligation(db, record);
        dispatch({ type: 'UPDATE_OBLIGATION', payload: record });
      }),
    [db, runMutation, state.obligations]
  );

  const removeObligationRecord = useCallback(
    (id) =>
      runMutation(async () => {
        await deleteObligation(db, id);
        dispatch({ type: 'REMOVE_OBLIGATION', payload: { id } });
      }),
    [db, runMutation]
  );

  const updateObligationStatusRecord = useCallback(
    (id, status, nextDueDate) =>
      runMutation(async () => {
        const updatedAt = nowIso();
        await updateObligationStatus(db, id, status, nextDueDate, updatedAt);
        dispatch({
          type: 'UPDATE_OBLIGATION_STATUS',
          payload: { id, status, nextDueDate, updatedAt },
        });
      }),
    [db, runMutation]
  );

  const addCalculationHistory = useCallback(
    (entry) =>
      runMutation(async () => {
        const record = {
          ...entry,
          id: createId('history'),
          calculatedAt: nowIso(),
        };
        await insertCalculationHistory(db, record);
        dispatch({ type: 'ADD_HISTORY', payload: record });
      }),
    [createId, db, runMutation]
  );

  const removeCalculationHistory = useCallback(
    (id) =>
      runMutation(async () => {
        await deleteCalculationHistory(db, id);
        dispatch({ type: 'DELETE_HISTORY', payload: { id } });
      }),
    [db, runMutation]
  );

  const clearHistory = useCallback(
    () =>
      runMutation(async () => {
        await clearCalculationHistory(db);
        dispatch({ type: 'CLEAR_HISTORY' });
      }),
    [db, runMutation]
  );

  const clearAll = useCallback(
    () =>
      runMutation(async () => {
        await clearAllData(db);
        dispatch({ type: 'CLEAR_ALL' });
        setDatabaseInfo(await getDatabaseInfo(db));
      }),
    [db, runMutation]
  );

  const exportBackup = useCallback(
    () =>
      runMutation(async () => {
        const backup = await createBackupData(db);
        await exportBackupFile(backup);
      }),
    [db, runMutation]
  );

  const restoreBackup = useCallback(
    () =>
      runMutation(async () => {
        const backup = await pickBackupFile();
        if (!backup) return false;
        await restoreBackupData(db, backup);
        await loadData();
        return true;
      }),
    [db, loadData, runMutation]
  );

  const refreshDatabaseInfo = useCallback(
    () =>
      runMutation(async () => {
        const info = await getDatabaseInfo(db);
        setDatabaseInfo(info);
        return info;
      }),
    [db, runMutation]
  );

  const value = useMemo(
    () => ({
      ...state,
      isLoading,
      databaseError,
      databaseInfo,
      addPurposeGoal,
      updatePurposeGoal: updatePurposeGoalRecord,
      removePurposeGoal: removePurposeGoalRecord,
      addSavingsGoal,
      updateSavingsGoal: updateSavingsGoalRecord,
      removeSavingsGoal: removeSavingsGoalRecord,
      updateSavingsGoalAmount,
      markSavingsGoalCompleted,
      saveRetirementPlan,
      addPortfolio,
      updatePortfolio: updatePortfolioRecord,
      removePortfolio: removePortfolioRecord,
      addSchedule,
      removeSchedule,
      addObligation,
      updateObligation: updateObligationRecord,
      removeObligation: removeObligationRecord,
      updateObligationStatus: updateObligationStatusRecord,
      addCalculationHistory,
      removeCalculationHistory,
      clearHistory,
      clearAll,
      exportBackup,
      restoreBackup,
      refreshDatabaseInfo,
      reload: loadData,
    }),
    [
      state,
      isLoading,
      databaseError,
      databaseInfo,
      addPurposeGoal,
      updatePurposeGoalRecord,
      removePurposeGoalRecord,
      addSavingsGoal,
      updateSavingsGoalRecord,
      removeSavingsGoalRecord,
      updateSavingsGoalAmount,
      markSavingsGoalCompleted,
      saveRetirementPlan,
      addPortfolio,
      updatePortfolioRecord,
      removePortfolioRecord,
      addSchedule,
      removeSchedule,
      addObligation,
      updateObligationRecord,
      removeObligationRecord,
      updateObligationStatusRecord,
      addCalculationHistory,
      removeCalculationHistory,
      clearHistory,
      clearAll,
      exportBackup,
      restoreBackup,
      refreshDatabaseInfo,
      loadData,
    ]
  );

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2DD4BF" />
      </View>
    );
  }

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

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#0B1220',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
