export enum ActiveTab {
  Habits = 'HABITS',
  Finance = 'FINANCE',
}

export enum TransactionType {
  Income = 'INCOME',
  Expense = 'EXPENSE',
}

export enum Recurrence {
  Daily = 'DAILY',
  Weekly = 'WEEKLY',
  Monthly = 'MONTHLY',
  Yearly = 'YEARLY',
}

export interface Habit {
  id: string;
  name: string;
  completions: { [date: string]: boolean };
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
  type: TransactionType;
  recurringSourceId?: string;
}

export interface RecurringTransaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  recurrence: Recurrence;
  startDate: string; // YYYY-MM-DD
  nextDueDate: string; // YYYY-MM-DD
}
