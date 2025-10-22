import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Header from './components/Header';
import Tabs from './components/Tabs';
import HabitTracker from './components/HabitTracker';
import FinanceTracker from './components/FinanceTracker';
import useLocalStorage from './hooks/useLocalStorage';
import { ActiveTab, Habit, Transaction, RecurringTransaction, TransactionType, Recurrence } from './types';

const getTodayDateString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const todayWithOffset = new Date(today.getTime() - (offset * 60 * 1000));
    return todayWithOffset.toISOString().split('T')[0];
};

const App: React.FC = () => {
    const today = getTodayDateString();
    const [activeTab, setActiveTab] = useState<ActiveTab>(ActiveTab.Habits);

    const [habits, setHabits] = useLocalStorage<Habit[]>('zenith-habits', []);
    const [transactions, setTransactions] = useLocalStorage<Transaction[]>('zenith-transactions', []);
    const [recurringTransactions, setRecurringTransactions] = useLocalStorage<RecurringTransaction[]>('zenith-recurring-transactions', []);

    // Habit Handlers
    const addHabit = (name: string) => {
        if (name.trim()) {
            setHabits([...habits, { id: uuidv4(), name, completions: {} }]);
        }
    };

    const deleteHabit = (id: string) => {
        setHabits(habits.filter(h => h.id !== id));
    };

    const toggleHabit = (id: string, date: string) => {
        setHabits(habits.map(h => {
            if (h.id === id) {
                const newCompletions = { ...h.completions };
                if (newCompletions[date]) {
                    delete newCompletions[date];
                } else {
                    newCompletions[date] = true;
                }
                return { ...h, completions: newCompletions };
            }
            return h;
        }));
    };

    // Process recurring transactions
    useEffect(() => {
        const todayDate = new Date(today + 'T00:00:00');
        let transactionsWereUpdated = false;

        const updatedRecurring = recurringTransactions.map(rt => {
            let newRt = { ...rt };
            let nextDueDate = new Date(newRt.nextDueDate + 'T00:00:00');

            while (nextDueDate <= todayDate) {
                const dueDateString = nextDueDate.toISOString().split('T')[0];
                const alreadyExists = transactions.some(t => t.recurringSourceId === newRt.id && t.date === dueDateString);

                if (!alreadyExists) {
                    const newTransaction: Transaction = {
                        id: uuidv4(),
                        date: dueDateString,
                        description: newRt.description,
                        amount: newRt.amount,
                        type: newRt.type,
                        recurringSourceId: newRt.id,
                    };
                    setTransactions(prev => [...prev, newTransaction].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
                    transactionsWereUpdated = true;
                }
                
                switch(newRt.recurrence) {
                    case Recurrence.Daily:
                        nextDueDate.setUTCDate(nextDueDate.getUTCDate() + 1);
                        break;
                    case Recurrence.Weekly:
                        nextDueDate.setUTCDate(nextDueDate.getUTCDate() + 7);
                        break;
                    case Recurrence.Monthly:
                        nextDueDate.setUTCMonth(nextDueDate.getUTCMonth() + 1);
                        break;
                    case Recurrence.Yearly:
                        nextDueDate.setUTCFullYear(nextDueDate.getUTCFullYear() + 1);
                        break;
                }
            }
            newRt.nextDueDate = nextDueDate.toISOString().split('T')[0];
            return newRt;
        });

        if(transactionsWereUpdated) {
             setRecurringTransactions(updatedRecurring);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [today]);

    // Finance Handlers
    const addTransaction = (transaction: Omit<Transaction, 'id' | 'date'>) => {
        const newTransaction = { ...transaction, id: uuidv4(), date: today };
        setTransactions(prev => [newTransaction, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };

    const deleteTransaction = (id: string) => {
        setTransactions(transactions.filter(t => t.id !== id));
    };

    const addRecurringTransaction = (transaction: Omit<RecurringTransaction, 'id'>) => {
        setRecurringTransactions(prev => [...prev, { ...transaction, id: uuidv4() }]);
    };

    const deleteRecurringTransaction = (id: string) => {
        setRecurringTransactions(recurringTransactions.filter(rt => rt.id !== id));
        setTransactions(transactions.filter(t => t.recurringSourceId !== id));
    };

    return (
        <div className="bg-black min-h-screen text-white font-sans flex flex-col max-h-screen">
            <Header />
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <main className="flex-grow p-4 overflow-y-hidden flex flex-col">
                {activeTab === ActiveTab.Habits ? (
                    <HabitTracker
                        habits={habits}
                        onAddHabit={addHabit}
                        onDeleteHabit={deleteHabit}
                        onToggleHabit={toggleHabit}
                        today={today}
                    />
                ) : (
                    <FinanceTracker
                        transactions={transactions}
                        onAddTransaction={addTransaction}
                        onDeleteTransaction={deleteTransaction}
                        recurringTransactions={recurringTransactions}
                        onAddRecurringTransaction={addRecurringTransaction}
                        onDeleteRecurringTransaction={deleteRecurringTransaction}
                        today={today}
                    />
                )}
            </main>
        </div>
    );
};

export default App;
