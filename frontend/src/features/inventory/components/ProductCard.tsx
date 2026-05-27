import React from 'react';
import { Product } from '../types';
import VariantMatrix from './VariantMatrix';
import { Tag, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const totalStock = product.variants.reduce((acc, v) => acc + v.currentStock, 0);

  return (
    <div className="bg-white border-2 border-gray-100 rounded-2xl p-6 shadow-sm hover:border-black transition-all group">
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Tag className="w-3 h-3 text-gray-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              {product.category || 'Footwear'}
            </span>
          </div>
          <h3 className="font-black text-xl leading-tight group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-gray-500 font-medium">{product.brand}</p>
        </div>
        <div className="text-right">
          <div className="bg-black text-white px-3 py-1 rounded-full text-[10px] font-black tracking-tighter">
            {product.code || 'SKU-NONE'}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-[10px] font-bold text-gray-400 mb-3 uppercase tracking-wider">Inventory Status</p>
        <VariantMatrix variants={product.variants} />
      </div>

      <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${totalStock > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            <Package className="w-4 h-4" />
          </div>
          <span className="text-sm font-black">
            {totalStock} <span className="text-gray-400 font-bold ml-1 uppercase text-[10px]">Pairs in stock</span>
          </span>
        </div>
        <button 
          onClick={() => navigate(`/inventory/${product.id}`)}
          className="text-xs font-black uppercase tracking-widest hover:underline decoration-2 underline-offset-4"
        >
          Manage →
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
