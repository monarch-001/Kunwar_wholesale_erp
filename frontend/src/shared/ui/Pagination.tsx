import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useQueryParams } from '../hooks/useQueryParams';

interface PaginationProps {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const Pagination: React.FC<PaginationProps> = ({ 
  total, 
  page, 
  limit, 
  totalPages 
}) => {
  const { setParam } = useQueryParams();

  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 px-2">
      <div className="text-sm text-gray-500 font-medium order-2 sm:order-1">
        Showing <span className="text-black font-black">{(page - 1) * limit + 1}</span> to{' '}
        <span className="text-black font-black">{Math.min(page * limit, total)}</span> of{' '}
        <span className="text-black font-black">{total}</span> results
      </div>
      
      <div className="flex items-center gap-2 order-1 sm:order-2">
        <button
          onClick={() => setParam('page', page - 1)}
          disabled={page === 1}
          className="p-2 border-2 border-gray-100 rounded-xl hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <ChevronLeft className="w-5 h-5 stroke-[3]" />
        </button>
        
        <div className="flex items-center gap-1">
          {[...Array(totalPages)].map((_, i) => {
            const p = i + 1;
            // Basic logical pagination (show current, surrounding, and first/last)
            if (
              p === 1 || 
              p === totalPages || 
              (p >= page - 1 && p <= page + 1)
            ) {
              return (
                <button
                  key={p}
                  onClick={() => setParam('page', p)}
                  className={`w-10 h-10 rounded-xl font-black text-sm transition-all ${
                    page === p 
                      ? 'bg-black text-white shadow-lg' 
                      : 'hover:bg-gray-100 text-gray-400 hover:text-black'
                  }`}
                >
                  {p}
                </button>
              );
            }
            if (p === page - 2 || p === page + 2) {
              return <span key={p} className="px-1 text-gray-300">...</span>;
            }
            return null;
          })}
        </div>

        <button
          onClick={() => setParam('page', page + 1)}
          disabled={page === totalPages}
          className="p-2 border-2 border-gray-100 rounded-xl hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <ChevronRight className="w-5 h-5 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
