const initialPlanningState = {
  purposeGoals: [],
  savingsGoals: [],
  portfolios: [],
  retirementPlan: null,
  obligations: [],
  calculationHistory: [],
  schedules: [],
};

function planningReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return {
        ...state,
        ...action.payload,
      };
    case 'ADD_PURPOSE_GOAL':
      return {
        ...state,
        purposeGoals: [...state.purposeGoals, action.payload],
      };
    case 'UPDATE_PURPOSE_GOAL':
      return {
        ...state,
        purposeGoals: state.purposeGoals.map((goal) =>
          goal.id === action.payload.id ? { ...goal, ...action.payload } : goal
        ),
      };
    case 'REMOVE_PURPOSE_GOAL':
      return {
        ...state,
        purposeGoals: state.purposeGoals.filter(
          (goal) => goal.id !== action.payload.id
        ),
      };
    case 'ADD_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: [...state.savingsGoals, action.payload],
      };
    case 'UPDATE_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: state.savingsGoals.map((goal) =>
          goal.id === action.payload.id
            ? {
                ...goal,
                ...action.payload,
                completed:
                  action.payload.currentSaved >= action.payload.targetAmount,
              }
            : goal
        ),
      };
    case 'REMOVE_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: state.savingsGoals.filter(
          (goal) => goal.id !== action.payload.id
        ),
      };
    case 'UPDATE_SAVINGS_AMOUNT':
      return {
        ...state,
        savingsGoals: state.savingsGoals.map((goal) =>
          goal.id === action.payload.id
            ? {
                ...goal,
                currentSaved: action.payload.currentSaved,
                completed: action.payload.currentSaved >= goal.targetAmount,
              }
            : goal
        ),
      };
    case 'MARK_SAVINGS_COMPLETED':
      return {
        ...state,
        savingsGoals: state.savingsGoals.map((goal) =>
          goal.id === action.payload.id
            ? { ...goal, completed: true }
            : goal
        ),
      };
    case 'ADD_PORTFOLIO':
      return {
        ...state,
        portfolios: [...state.portfolios, action.payload],
      };
    case 'UPDATE_PORTFOLIO':
      return {
        ...state,
        portfolios: state.portfolios.map((portfolio) =>
          portfolio.id === action.payload.id
            ? { ...portfolio, ...action.payload }
            : portfolio
        ),
      };
    case 'REMOVE_PORTFOLIO':
      return {
        ...state,
        portfolios: state.portfolios.filter(
          (portfolio) => portfolio.id !== action.payload.id
        ),
      };
    case 'SET_RETIREMENT_PLAN':
      return {
        ...state,
        retirementPlan: action.payload,
      };
    case 'ADD_OBLIGATION':
      return {
        ...state,
        obligations: [...state.obligations, action.payload],
      };
    case 'UPDATE_OBLIGATION':
      return {
        ...state,
        obligations: state.obligations.map((obligation) =>
          obligation.id === action.payload.id
            ? { ...obligation, ...action.payload }
            : obligation
        ),
      };
    case 'UPDATE_OBLIGATION_STATUS':
      return {
        ...state,
        obligations: state.obligations.map((obligation) =>
          obligation.id === action.payload.id
            ? {
                ...obligation,
                status: action.payload.status,
                nextDueDate: action.payload.nextDueDate,
                updatedAt: action.payload.updatedAt,
              }
            : obligation
        ),
      };
    case 'REMOVE_OBLIGATION':
      return {
        ...state,
        obligations: state.obligations.filter(
          (obligation) => obligation.id !== action.payload.id
        ),
      };
    case 'ADD_HISTORY':
      return {
        ...state,
        calculationHistory: [action.payload, ...state.calculationHistory],
      };
    case 'DELETE_HISTORY':
      return {
        ...state,
        calculationHistory: state.calculationHistory.filter(
          (entry) => entry.id !== action.payload.id
        ),
      };
    case 'CLEAR_HISTORY':
      return {
        ...state,
        calculationHistory: [],
      };
    case 'ADD_SCHEDULE':
      return {
        ...state,
        schedules: [action.payload, ...state.schedules],
      };
    case 'REMOVE_SCHEDULE':
      return {
        ...state,
        schedules: state.schedules.filter(
          (schedule) => schedule.id !== action.payload.id
        ),
      };
    case 'CLEAR_ALL':
      return {
        ...initialPlanningState,
      };
    default:
      return state;
  }
}

module.exports = {
  initialPlanningState,
  planningReducer,
};
