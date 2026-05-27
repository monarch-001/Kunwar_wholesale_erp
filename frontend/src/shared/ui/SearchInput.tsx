import React, { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useQueryParams } from '../hooks/useQueryParams';

interface SearchInputProps {
  placeholder?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({ 
  placeholder = "Search...", 
  className = "" 
}) => {
  const { params, setParam } = useQueryParams();
  const [value, setValue] = useState(params.search || '');

  useEffect(() => {
    setValue(params.search || '');
  }, [params.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (value !== (params.search || '')) {
        setParam('search', value);
        setParam('page', 1); // Reset to page 1 on search
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [value, params.search, setParam]);

  return (
    <div className={`relative group ${className}`}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-black transition-colors" />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-12 pr-10 py-3 bg-white border-2 border-gray-100 rounded-2xl focus:border-black focus:ring-0 transition-all font-medium text-gray-900 placeholder:text-gray-400"
      />
      {value && (
        <button
          onClick={() => setValue('')}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>
      )}
    </div>
  );
};
