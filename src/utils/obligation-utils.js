function parseDate(value) {
  if (typeof value !== 'string' || !/^(\d{4})-(\d{2})-(\d{2})$/.test(value)) {
    throw new Error('Use dates in YYYY-MM-DD format.');
  }
  const [, year, month, day] = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    throw new Error(`"${value}" is not a valid date.`);
  }
  return date;
}

function addMonthsPreservingEnd(date, months) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const targetMonth = month + months;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  const lastDay = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0)
  ).getUTCDate();
  return new Date(
    Date.UTC(targetYear, normalizedMonth, Math.min(day, lastDay))
  );
}

function calculateNextDueDate(
  dueDate,
  frequency,
  currentDate,
  includeCurrent = true
) {
  const date = parseDate(dueDate);
  const current = parseDate(
    currentDate || new Date().toISOString().slice(0, 10)
  );

  if (frequency === 'one-time') return dueDate;

  const intervals = {
    weekly: 7,
    monthly: 1,
    quarterly: 3,
    'half-yearly': 6,
    yearly: 12,
  };

  if (frequency === 'weekly') {
    let next = date;
    while (includeCurrent ? next < current : next <= current) {
      next = new Date(next.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
    return next.toISOString().slice(0, 10);
  }

  const months = intervals[frequency];
  if (!months) throw new Error('Select a valid payment frequency.');

  let next = date;
  while (includeCurrent ? next < current : next <= current) {
    next = addMonthsPreservingEnd(next, months);
  }
  return next.toISOString().slice(0, 10);
}

function getObligationSections(obligations, currentDate) {
  const today = parseDate(
    currentDate || new Date().toISOString().slice(0, 10)
  );
  const upcoming = [];
  const overdue = [];

  for (const obligation of obligations) {
    const nextDate = parseDate(obligation.nextDueDate);
    const recurringUpcoming =
      obligation.frequency !== 'one-time' &&
      obligation.status === 'paid' &&
      nextDate >= today;
    const pendingUpcoming =
      obligation.status === 'pending' && nextDate >= today;

    if (recurringUpcoming || pendingUpcoming) upcoming.push(obligation);
    if (obligation.status === 'pending' && nextDate < today) {
      overdue.push(obligation);
    }
  }

  return {
    upcoming: upcoming.sort(
      (a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate)
    ),
    overdue: overdue.sort(
      (a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate)
    ),
  };
}

module.exports = {
  calculateNextDueDate,
  getObligationSections,
};
