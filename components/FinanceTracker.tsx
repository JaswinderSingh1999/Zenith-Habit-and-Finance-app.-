import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, RecurringTransaction, Recurrence } from '../types';
import { PlusIcon, TrashIcon } from './Icons';
import FinanceCharts from './FinanceCharts';

interface FinanceTrackerProps {
    transactions: Transaction[];
    onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
    onDeleteTransaction: (id: string) => void;
    recurringTransactions: RecurringTransaction[];
    onAddRecurringTransaction: (transaction: Omit<RecurringTransaction, 'id'>) => void;
    onDeleteRecurringTransaction: (id: string) => void;
    today: string;
}

const TransactionForm: React.FC<{ onAddTransaction: FinanceTrackerProps['onAddTransaction'] }> = ({ onAddTransaction }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<TransactionType>(TransactionType.Expense);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description.trim() || !amount) return;
        onAddTransaction({ description, amount: parseFloat(amount), type });
        setDescription('');
        setAmount('');
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 sticky top-0 py-4 bg-black z-10">
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="flex-grow bg-gray-800 text-white placeholder-gray-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" className="w-full sm:w-32 bg-gray-800 text-white placeholder-gray-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" step="0.01" />
            <select value={type} onChange={e => setType(e.target.value as TransactionType)} className="w-full sm:w-32 bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value={TransactionType.Income}>Income</option>
                <option value={TransactionType.Expense}>Expense</option>
            </select>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-3 rounded-lg transition-colors duration-200 disabled:bg-gray-600" disabled={!description.trim() || !amount}><PlusIcon className="w-6 h-6" /></button>
        </form>
    );
};

const RecurringTransactionForm: React.FC<{ onAddRecurringTransaction: FinanceTrackerProps['onAddRecurringTransaction'], today: string }> = ({ onAddRecurringTransaction, today }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<TransactionType>(TransactionType.Expense);
    const [recurrence, setRecurrence] = useState<Recurrence>(Recurrence.Monthly);
    const [startDate, setStartDate] = useState(today);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description.trim() || !amount) return;
        onAddRecurringTransaction({ description, amount: parseFloat(amount), type, recurrence, startDate, nextDueDate: startDate });
        setDescription(''); setAmount(''); setStartDate(today);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 mt-2">
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Recurring Description" className="flex-grow bg-gray-800 text-white placeholder-gray-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" className="w-full sm:w-28 bg-gray-800 text-white placeholder-gray-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" step="0.01" />
            <select value={type} onChange={e => setType(e.target.value as TransactionType)} className="bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value={TransactionType.Income}>Income</option>
                <option value={TransactionType.Expense}>Expense</option>
            </select>
            <select value={recurrence} onChange={e => setRecurrence(e.target.value as Recurrence)} className="bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                {/* FIX: Explicitly type 'r' as Recurrence to resolve type inference issues. */}
                {Object.values(Recurrence).map((r: Recurrence) => <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>)}
            </select>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button type="submit" className="bg-sky-600 hover:bg-sky-700 text-white font-bold p-3 rounded-lg transition-colors duration-200 disabled:bg-gray-600" disabled={!description.trim() || !amount}><PlusIcon className="w-6 h-6" /></button>
        </form>
    );
};


const FinanceTracker: React.FC<FinanceTrackerProps> = ({ transactions, onAddTransaction, onDeleteTransaction, recurringTransactions, onAddRecurringTransaction, onDeleteRecurringTransaction, today }) => {
    const [showRecurring, setShowRecurring] = useState(false);

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
    }

    return (
        <div className="flex flex-col h-full">
            <TransactionForm onAddTransaction={onAddTransaction} />
            <FinanceCharts transactions={transactions} recurringTransactions={recurringTransactions} />
            
            <div className="bg-gray-900 rounded-xl mt-4 p-4">
                <button onClick={() => setShowRecurring(!showRecurring)} className="w-full text-left font-semibold text-lg mb-2">
                    {showRecurring ? 'Hide' : 'Show'} Recurring Transactions
                </button>
                {showRecurring && (
                    <>
                        <RecurringTransactionForm onAddRecurringTransaction={onAddRecurringTransaction} today={today} />
                        <div className="space-y-2 mt-4 max-h-48 overflow-y-auto">
                            {recurringTransactions.length > 0 ? recurringTransactions.map(rt => (
                                <div key={rt.id} className="flex justify-between items-center bg-gray-800 p-3 rounded-lg group">
                                    <div>
                                        <p>{rt.description}</p>
                                        <p className="text-sm text-gray-400">Next due: {formatDate(rt.nextDueDate)}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className={`font-semibold ${rt.type === TransactionType.Income ? 'text-green-400' : 'text-red-400'}`}>${rt.amount.toFixed(2)}</p>
                                        <button onClick={() => onDeleteRecurringTransaction(rt.id)} className="text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-5 h-5" /></button>
                                    </div>
                                </div>
                            )) : <p className="text-gray-500 text-center py-4">No recurring transactions.</p>}
                        </div>
                    </>
                )}
            </div>

            <div className="flex-grow overflow-y-auto pt-4">
                <h3 className="text-lg font-semibold mb-2">Recent Transactions</h3>
                {transactions.length === 0 ? (
                     <div className="text-center text-gray-500 pt-16">
                        <p>No transactions yet.</p>
                        <p className="text-sm">Add one above to get started!</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {transactions.map(t => (
                            <div key={t.id} className="flex items-center bg-gray-900 p-4 rounded-xl group">
                                <div className="flex-grow">
                                    <p className="font-medium text-white">{t.description}</p>
                                    <p className="text-sm text-gray-400">{formatDate(t.date)}</p>
                                </div>
                                <p className={`font-semibold text-lg ${t.type === TransactionType.Income ? 'text-green-400' : 'text-red-400'}`}>
                                    {t.type === TransactionType.Income ? '+' : '-'}${t.amount.toFixed(2)}
                                </p>
                                <button onClick={() => onDeleteTransaction(t.id)} className="ml-4 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FinanceTracker;