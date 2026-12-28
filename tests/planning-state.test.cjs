const test = require('node:test');
const assert = require('node:assert/strict');

const {
  initialPlanningState,
  planningReducer,
} = require('../src/utils/planning-state');

test('purpose goals can be added, updated and deleted', () => {
  const added = planningReducer(initialPlanningState, {
    type: 'ADD_PURPOSE_GOAL',
    payload: { id: 'purpose-1', goalName: 'Education' },
  });
  const updated = planningReducer(added, {
    type: 'UPDATE_PURPOSE_GOAL',
    payload: { id: 'purpose-1', goalName: 'Engineering education' },
  });
  const deleted = planningReducer(updated, {
    type: 'REMOVE_PURPOSE_GOAL',
    payload: { id: 'purpose-1' },
  });

  assert.equal(added.purposeGoals.length, 1);
  assert.equal(updated.purposeGoals[0].goalName, 'Engineering education');
  assert.equal(deleted.purposeGoals.length, 0);
});

test('savings goals can be added, updated, amount-updated and deleted', () => {
  const added = planningReducer(initialPlanningState, {
    type: 'ADD_SAVINGS_GOAL',
    payload: {
      id: 'saving-1',
      goalName: 'Emergency fund',
      targetAmount: 10000,
      currentSaved: 0,
      completed: false,
    },
  });
  const updated = planningReducer(added, {
    type: 'UPDATE_SAVINGS_GOAL',
    payload: {
      id: 'saving-1',
      goalName: 'Emergency reserve',
      targetAmount: 12000,
      currentSaved: 0,
    },
  });
  const amountUpdated = planningReducer(updated, {
    type: 'UPDATE_SAVINGS_AMOUNT',
    payload: { id: 'saving-1', currentSaved: 12000 },
  });
  const deleted = planningReducer(amountUpdated, {
    type: 'REMOVE_SAVINGS_GOAL',
    payload: { id: 'saving-1' },
  });

  assert.equal(updated.savingsGoals[0].goalName, 'Emergency reserve');
  assert.equal(amountUpdated.savingsGoals[0].completed, true);
  assert.equal(deleted.savingsGoals.length, 0);
});

test('savings goals can be manually marked complete', () => {
  const state = {
    purposeGoals: [],
    savingsGoals: [
      {
        id: 'saving-1',
        targetAmount: 10000,
        currentSaved: 5000,
        completed: false,
      },
    ],
  };
  const result = planningReducer(state, {
    type: 'MARK_SAVINGS_COMPLETED',
    payload: { id: 'saving-1' },
  });

  assert.equal(result.savingsGoals[0].completed, true);
});

test('portfolios can be added, updated and deleted', () => {
  const added = planningReducer(initialPlanningState, {
    type: 'ADD_PORTFOLIO',
    payload: {
      id: 'portfolio-1',
      name: 'Balanced plan',
      monthlySip: 10000,
      durationMonths: 120,
    },
  });

  test('saved schedules can be added and removed', () => {
    const added = planningReducer(initialPlanningState, {
      type: 'ADD_SCHEDULE',
      payload: {
        id: 'schedule-1',
        portfolioId: 'portfolio-1',
        frequency: 'monthly',
      },
    });
    const removed = planningReducer(added, {
      type: 'REMOVE_SCHEDULE',
      payload: { id: 'schedule-1' },
    });

    assert.equal(added.schedules.length, 1);
    assert.equal(removed.schedules.length, 0);
  });
  const updated = planningReducer(added, {
    type: 'UPDATE_PORTFOLIO',
    payload: {
      id: 'portfolio-1',
      name: 'Updated balanced plan',
      monthlySip: 12000,
      durationMonths: 120,
    },
  });
  const deleted = planningReducer(updated, {
    type: 'REMOVE_PORTFOLIO',
    payload: { id: 'portfolio-1' },
  });

  assert.equal(added.portfolios.length, 1);
  assert.equal(updated.portfolios[0].name, 'Updated balanced plan');
  assert.equal(deleted.portfolios.length, 0);
});
