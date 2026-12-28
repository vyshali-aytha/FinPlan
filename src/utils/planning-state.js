const initialPlanningState = {
  purposeGoals: [],
  savingsGoals: [],
  portfolios: [],
};

function planningReducer(state, action) {
  switch (action.type) {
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
    default:
      return state;
  }
}

module.exports = {
  initialPlanningState,
  planningReducer,
};
