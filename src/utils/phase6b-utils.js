function normalizeOptionalText(value) {
  return typeof value === 'string' ? value : '';
}

function runMutationSafely(operation, onError) {
  return Promise.resolve()
    .then(operation)
    .then((value) => ({ ok: true, value }))
    .catch((error) => {
      if (onError) onError(error);
      return { ok: false, error };
    });
}

async function runCalculationWithHistory({
  calculate,
  saveHistory,
  onHistoryError,
}) {
  const result = calculate();
  try {
    await saveHistory(result);
  } catch (error) {
    if (onHistoryError) onHistoryError(error);
  }
  return result;
}

function mergeObligationEdit(existing, fields, calculateNextDueDate) {
  const dueDateChanged =
    fields.dueDate !== existing.dueDate ||
    fields.frequency !== existing.frequency;
  const nextDueDate = dueDateChanged
    ? calculateNextDueDate(fields.dueDate, fields.frequency)
    : existing.nextDueDate;

  return {
    ...fields,
    id: existing.id,
    status: existing.status,
    nextDueDate,
  };
}

module.exports = {
  normalizeOptionalText,
  runMutationSafely,
  runCalculationWithHistory,
  mergeObligationEdit,
};
