import React, { useState } from 'react';
import { Filter, X, RotateCcw } from 'lucide-react';
import { useQueryParams } from '../hooks/useQueryParams';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterSectionProps {
  title: string;
  paramKey: string;
  options: FilterOption[];
  isMulti?: boolean;
}

const FilterSection: React.FC<FilterSectionProps> = ({ title, paramKey, options, isMulti = false }) => {
  const { params, setParam } = useQueryParams();
  const activeValue = params[paramKey];

  const toggleValue = (value: string) => {
    if (isMulti) {
      const currentValues = Array.isArray(activeValue) ? activeValue : activeValue ? [activeValue] : [];
      const nextValues = currentValues.includes(value)
        ? currentValues.filter((v: string) => v !== value)
        : [...currentValues, value];
      setParam(paramKey, nextValues.length ? nextValues : null);
    } else {
      setParam(paramKey, activeValue === value ? null : value);
    }
    setParam('page', 1);
  };

  const isSelected = (value: string) => {
    if (isMulti) {
      return Array.isArray(activeValue) ? activeValue.includes(value) : activeValue === value;
    }
    return activeValue === value;
  };

  return (
    <div className="mb-6">
      <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-3">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => toggleValue(opt.value)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              isSelected(opt.value)
                ? 'bg-black text-white shadow-md'
                : 'bg-white border-2 border-gray-100 text-gray-500 hover:border-black hover:text-black'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};

interface FilterDrawerProps {
  sections: FilterSectionProps[];
  customFilters?: React.ReactNode;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({ sections, customFilters }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { params, clearParams } = useQueryParams();
  
  const activeFiltersCount = Object.keys(params).filter(k => k !== 'page' && k !== 'limit').length;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="relative p-3 bg-white border-2 border-gray-100 rounded-2xl hover:border-black transition-all group"
      >
        <Filter className="w-6 h-6 text-gray-400 group-hover:text-black transition-colors" />
        {activeFiltersCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
            {activeFiltersCount}
          </span>
        )}
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[60] shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-2xl font-black tracking-tighter">Advanced Filters</h2>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {sections.map((section) => (
              <FilterSection key={section.paramKey} {...section} />
            ))}
            {customFilters}
          </div>

          <div className="p-6 border-t flex gap-4 bg-gray-50">
            <button
              onClick={() => {
                clearParams();
                setIsOpen(false);
              }}
              className="flex-1 px-6 py-4 bg-white border-2 border-gray-200 rounded-2xl font-black text-sm text-gray-400 hover:text-black hover:border-black transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              RESET
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="flex-1 px-6 py-4 bg-black text-white rounded-2xl font-black text-sm shadow-xl hover:bg-gray-800 transition-all"
            >
              SHOW RESULTS
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
