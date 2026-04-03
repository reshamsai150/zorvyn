const { RECORD_TYPES } = require("../constants");
const { readState } = require("../store");
const { sortByDateDescending } = require("../utils");

function sumAmounts(records) {
  return Number(
    records.reduce((total, record) => total + record.amount, 0).toFixed(2),
  );
}

function buildSummary() {
  const records = readState().records;
  const incomeRecords = records.filter(
    (record) => record.type === RECORD_TYPES.INCOME,
  );
  const expenseRecords = records.filter(
    (record) => record.type === RECORD_TYPES.EXPENSE,
  );

  const totalIncome = sumAmounts(incomeRecords);
  const totalExpenses = sumAmounts(expenseRecords);

  const categoryTotalsMap = records.reduce((accumulator, record) => {
    const current = accumulator[record.category] || {
      category: record.category,
      income: 0,
      expense: 0,
      net: 0,
    };

    if (record.type === RECORD_TYPES.INCOME) {
      current.income += record.amount;
      current.net += record.amount;
    } else {
      current.expense += record.amount;
      current.net -= record.amount;
    }

    accumulator[record.category] = current;
    return accumulator;
  }, {});

  const monthlyTrendsMap = records.reduce((accumulator, record) => {
    const month = record.date.slice(0, 7);
    const current = accumulator[month] || {
      month,
      income: 0,
      expense: 0,
      net: 0,
    };

    if (record.type === RECORD_TYPES.INCOME) {
      current.income += record.amount;
      current.net += record.amount;
    } else {
      current.expense += record.amount;
      current.net -= record.amount;
    }

    accumulator[month] = current;
    return accumulator;
  }, {});

  const recentActivity = sortByDateDescending(records, "date").slice(0, 5);

  return {
    totals: {
      totalIncome,
      totalExpenses,
      netBalance: Number((totalIncome - totalExpenses).toFixed(2)),
      recordCount: records.length,
    },
    categoryTotals: Object.values(categoryTotalsMap)
      .map((entry) => ({
        ...entry,
        income: Number(entry.income.toFixed(2)),
        expense: Number(entry.expense.toFixed(2)),
        net: Number(entry.net.toFixed(2)),
      }))
      .sort((left, right) => left.category.localeCompare(right.category)),
    monthlyTrends: Object.values(monthlyTrendsMap)
      .map((entry) => ({
        ...entry,
        income: Number(entry.income.toFixed(2)),
        expense: Number(entry.expense.toFixed(2)),
        net: Number(entry.net.toFixed(2)),
      }))
      .sort((left, right) => left.month.localeCompare(right.month)),
    recentActivity,
  };
}

module.exports = {
  buildSummary,
};
