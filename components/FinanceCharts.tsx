import React, { useMemo } from 'react';
import { Transaction, TransactionType, RecurringTransaction, Recurrence } from '../types';

interface FinanceChartsProps {
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
}

const FinanceCharts: React.FC<FinanceChartsProps> = ({ transactions, recurringTransactions }) => {
  const {
    totalIncome,
    totalExpenses,
    netBalance,
    recurringIncome,
    oneTimeIncome,
    recurringExpenses,
    oneTimeExpenses,
  } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // 1. Calculate projected totals from recurring transactions for the entire month
    let recurringIncome = 0;
    let recurringExpenses = 0;

    recurringTransactions.forEach(rt => {
      const startDate = new Date(rt.startDate);
      if (startDate.getUTCFullYear() > currentYear || (startDate.getUTCFullYear() === currentYear && startDate.getUTCMonth() > currentMonth)) {
        return; // Skip if it hasn't started yet
      }

      let occurrences = 0;
      switch (rt.recurrence) {
        case Recurrence.Daily:
          occurrences = daysInMonth;
          break;
        case Recurrence.Weekly:
          occurrences = daysInMonth / 7; // Approximation
          break;
        case Recurrence.Monthly:
          occurrences = 1;
          break;
        case Recurrence.Yearly:
          if (startDate.getUTCMonth() === currentMonth) {
            occurrences = 1;
          }
          break;
      }
      
      if (rt.type === TransactionType.Income) {
        recurringIncome += rt.amount * occurrences;
      } else {
        recurringExpenses += rt.amount * occurrences;
      }
    });
    
    // 2. Calculate totals from actual one-time (non-recurring) transactions for the current month
    const oneTimeTransactionsInMonth = transactions.filter(t => {
      const tDate = new Date(t.date);
      return (
        tDate.getUTCMonth() === currentMonth &&
        tDate.getUTCFullYear() === currentYear &&
        !t.recurringSourceId
      );
    });

    const oneTimeIncome = oneTimeTransactionsInMonth
      .filter(t => t.type === TransactionType.Income)
      .reduce((sum, t) => sum + t.amount, 0);

    const oneTimeExpenses = oneTimeTransactionsInMonth
      .filter(t => t.type === TransactionType.Expense)
      .reduce((sum, t) => sum + t.amount, 0);

    // 3. Combine projected recurring and actual one-time amounts
    const totalIncome = recurringIncome + oneTimeIncome;
    const totalExpenses = recurringExpenses + oneTimeExpenses;
    const netBalance = totalIncome - totalExpenses;

    return { totalIncome, totalExpenses, netBalance, recurringIncome, oneTimeIncome, recurringExpenses, oneTimeExpenses };
  }, [transactions, recurringTransactions]);
  
  const total = totalIncome + totalExpenses;
  const recIncomePercent = total > 0 ? (recurringIncome / total) * 100 : 0;
  const oneTimeIncomePercent = total > 0 ? (oneTimeIncome / total) * 100 : 0;
  const recExpensePercent = total > 0 ? (recurringExpenses / total) * 100 : 0;
  const oneTimeExpensePercent = total > 0 ? (oneTimeExpenses / total) * 100 : 0;

  return (
    <div className="bg-gray-900 rounded-xl p-4 my-4">
      <h3 className="text-lg font-semibold mb-3">This Month's Projected Summary</h3>
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-sm text-gray-400">Income</p>
          <p className="text-xl font-bold text-green-400">${totalIncome.toFixed(2)}</p>
          <p className="text-xs text-gray-500" title="Recurring Income">${recurringIncome.toFixed(0)} rec.</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Expenses</p>
          <p className="text-xl font-bold text-red-400">${totalExpenses.toFixed(2)}</p>
          <p className="text-xs text-gray-500" title="Recurring Expenses">${recurringExpenses.toFixed(0)} rec.</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Net</p>
          <p className={`text-xl font-bold ${netBalance >= 0 ? 'text-blue-400' : 'text-orange-400'}`}>${netBalance.toFixed(2)}</p>
          <p className="text-xs text-gray-500">&nbsp;</p>
        </div>
      </div>
      {total > 0 && (
        <div className="mt-4">
            <div className="w-full bg-gray-700 rounded-full h-4 flex overflow-hidden">
              <div className="bg-green-700 h-4 transition-all duration-500" style={{ width: `${recIncomePercent}%` }} title={`Recurring Income: $${recurringIncome.toFixed(2)}`}></div>
              <div className="bg-green-500 h-4 transition-all duration-500" style={{ width: `${oneTimeIncomePercent}%` }} title={`One-Time Income: $${oneTimeIncome.toFixed(2)}`}></div>
              <div className="bg-red-700 h-4 transition-all duration-500" style={{ width: `${recExpensePercent}%` }} title={`Recurring Expenses: $${recurringExpenses.toFixed(2)}`}></div>
              <div className="bg-red-500 h-4 transition-all duration-500" style={{ width: `${oneTimeExpensePercent}%` }} title={`One-Time Expenses: $${oneTimeExpenses.toFixed(2)}`}></div>
            </div>
        </div>
      )}
    </div>
  );
};

export default FinanceCharts;