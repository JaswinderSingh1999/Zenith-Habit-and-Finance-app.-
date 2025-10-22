
import React from 'react';
import { ActiveTab } from '../types';

interface TabsProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
  const tabClasses = (tab: ActiveTab) => 
    `w-full py-3 text-center text-sm font-semibold transition-colors duration-200 focus:outline-none ${
      activeTab === tab 
        ? 'text-white border-b-2 border-blue-500'
        : 'text-gray-500 hover:text-gray-300'
    }`;

  return (
    <div className="flex-shrink-0 flex border-b border-gray-800 mx-4">
      <button onClick={() => setActiveTab(ActiveTab.Habits)} className={tabClasses(ActiveTab.Habits)}>
        Habits
      </button>
      <button onClick={() => setActiveTab(ActiveTab.Finance)} className={tabClasses(ActiveTab.Finance)}>
        Finance
      </button>
    </div>
  );
};

export default Tabs;
