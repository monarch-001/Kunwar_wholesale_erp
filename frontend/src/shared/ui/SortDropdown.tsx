import React from 'react';
import { ArrowDownAZ, ArrowUpAZ, ArrowDownNarrowWide, ArrowUpWideNarrow } from 'lucide-react';
import { useQueryParams } from '../hooks/useQueryParams';

interface SortOption {
  label: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  icon: React.ReactNode;
}

const sortOptions: SortOption[] = [
  { label: 'Newest First', sortBy: 'createdAt', sortOrder: 'desc', icon: <ArrowDownNarrowWide className="w-4 h-4" /> },
  { label: 'Oldest First', sortBy: 'createdAt', sortOrder: 'asc', icon: <ArrowUpWideNarrow className="w-4 h-4" /> },
  { label: 'Name: A-Z', sortBy: 'name', sortOrder: 'asc', icon: <ArrowDownAZ className="w-4 h-4" /> },
  { label: 'Name: Z-A', sortBy: 'name', sortOrder: 'desc', icon: <ArrowUpAZ className="w-4 h-4" /> },
];

export const SortDropdown: React.FC = () => {
  const { params, setParams } = useQueryParams();
  
  const currentSort = sortOptions.find(
    opt => opt.sortBy === params.sortBy && opt.sortOrder === (params.sortOrder || 'desc')
  ) || sortOptions[0];

  return (
    <div className="relative group">
      <div className="flex items-center gap-2 p-3 bg-white border-2 border-gray-100 rounded-2xl cursor-pointer hover:border-black transition-all">
        {currentSort.icon}
        <span className="text-sm font-black whitespace-nowrap hidden md:inline">{currentSort.label}</span>
      </div>
      
      <div className="absolute top-full right-0 mt-2 w-48 bg-white border-2 border-gray-100 rounded-2xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-40 p-2">
        {sortOptions.map((opt) => (
          <button
            key={`${opt.sortBy}-${opt.sortOrder}`}
            onClick={() => setParams({ sortBy: opt.sortBy, sortOrder: opt.sortOrder, page: 1 })}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              currentSort.sortBy === opt.sortBy && currentSort.sortOrder === opt.sortOrder
                ? 'bg-black text-white'
                : 'hover:bg-gray-50 text-gray-500 hover:text-black'
            }`}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};
