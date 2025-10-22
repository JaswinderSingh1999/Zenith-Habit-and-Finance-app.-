import React, { useState } from 'react';
import { Habit } from '../types';
import { PlusIcon, TrashIcon, CheckIcon } from './Icons';

interface HabitTrackerProps {
    habits: Habit[];
    onAddHabit: (name: string) => void;
    onDeleteHabit: (id: string) => void;
    onToggleHabit: (id: string, date: string) => void;
    today: string;
}

const HabitForm: React.FC<{ onAddHabit: (name: string) => void }> = ({ onAddHabit }) => {
    const [name, setName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAddHabit(name);
        setName('');
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-2 sticky top-0 py-4 bg-black z-10">
            <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Add a new habit..."
                className="flex-grow bg-gray-800 text-white placeholder-gray-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-3 rounded-lg transition-colors duration-200 disabled:bg-gray-600"
                disabled={!name.trim()}
            >
                <PlusIcon className="w-6 h-6" />
            </button>
        </form>
    );
};

const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, onAddHabit, onDeleteHabit, onToggleHabit, today }) => {
    const pastDays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setUTCDate(date.getUTCDate() - i);
        return date.toISOString().split('T')[0];
    }).reverse();

    const getDayInitial = (dateStr: string) => {
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }).charAt(0);
    }
    
    const getDayOfMonth = (dateStr: string) => {
        const date = new Date(dateStr + 'T00:00:00');
        return date.getUTCDate();
    }

    return (
        <div className="flex flex-col h-full">
            <HabitForm onAddHabit={onAddHabit} />
            {habits.length === 0 ? (
                <div className="flex-grow flex items-center justify-center text-center text-gray-500">
                    <div>
                        <p>No habits yet.</p>
                        <p className="text-sm">Add one above to get started!</p>
                    </div>
                </div>
            ) : (
                <div className="flex-grow overflow-y-auto pt-4">
                    <div className="space-y-3">
                        {habits.map(habit => (
                            <div key={habit.id} className="bg-gray-900 rounded-xl p-4 flex items-center justify-between group">
                                <div className="flex-grow flex items-center gap-4">
                                     <button
                                        onClick={() => onDeleteHabit(habit.id)}
                                        className="text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                    <span className="font-medium text-lg">{habit.name}</span>
                                </div>
                                <div className="flex gap-2">
                                    {pastDays.map(date => {
                                        const isCompleted = habit.completions[date];
                                        const isToday = date === today;
                                        return (
                                            <div key={date} className="flex flex-col items-center gap-1">
                                                <span className={`text-xs ${isToday ? 'text-blue-400' : 'text-gray-400'}`}>
                                                    {getDayInitial(date)}
                                                </span>
                                                <button
                                                    onClick={() => onToggleHabit(habit.id, date)}
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                                        isCompleted
                                                            ? 'bg-green-500 hover:bg-green-600'
                                                            : 'bg-gray-700 hover:bg-gray-600'
                                                    } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
                                                >
                                                    {isCompleted ? <CheckIcon className="w-5 h-5 text-white" /> : <span className="text-xs text-gray-400">{getDayOfMonth(date)}</span>}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default HabitTracker;
