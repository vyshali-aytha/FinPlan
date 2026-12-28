function validateTaxRate(value, label) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Enter a tax rate for ${label}.`);
  }
  const rate = Number(value);
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new Error(
      `Tax rate for ${label} must be between 0 and 100.`
    );
  }
  return rate;
}

function getSavedScheduleForm(schedule) {
  return {
    portfolioId: schedule.portfolioId,
    categoryId: schedule.categoryId || 'portfolio',
    startDate: schedule.startDate,
    frequency: schedule.frequency,
  };
}

module.exports = {
  validateTaxRate,
  getSavedScheduleForm,
};
