import React from 'react';
import { Variant } from '../types';

interface VariantMatrixProps {
  variants: Variant[];
}

const VariantMatrix: React.FC<VariantMatrixProps> = ({ variants }) => {
  // Group variants by color
  const groupedByColor = variants.reduce((acc, variant) => {
    const color = variant.color || 'Standard';
    if (!acc[color]) acc[color] = [];
    acc[color].push(variant);
    return acc;
  }, {} as Record<string, Variant[]>);

  return (
    <div className="space-y-4">
      {Object.entries(groupedByColor).map(([color, colorVariants]) => (
        <div key={color} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-3 h-3 rounded-full border" style={{ backgroundColor: color.toLowerCase() }} />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{color}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {colorVariants.sort((a, b) => a.size.localeCompare(b.size)).map((v, i) => (
              <div 
                key={i} 
                className={`flex flex-col items-center min-w-[50px] p-2 rounded-md border bg-white ${v.currentStock <= 5 ? 'border-red-200 bg-red-50/30' : 'border-gray-200'}`}
              >
                <span className="text-[10px] font-bold text-gray-400">SIZE</span>
                <span className="text-sm font-black">{v.size}</span>
                <div className={`mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${v.currentStock <= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  {v.currentStock}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default VariantMatrix;
