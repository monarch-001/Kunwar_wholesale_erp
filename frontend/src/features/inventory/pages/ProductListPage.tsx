import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { inventoryService } from '../../../services/inventory.service';
import { Link } from 'react-router-dom';
import { Package, Plus, SearchX } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useQueryParams } from '../../../shared/hooks/useQueryParams';
import { SearchInput } from '../../../shared/ui/SearchInput';
import { FilterDrawer } from '../../../shared/ui/FilterDrawer';
import { SortDropdown } from '../../../shared/ui/SortDropdown';
import { Pagination } from '../../../shared/ui/Pagination';

const FilterInput: React.FC<{ label: string; paramKey: string; type?: string }> = ({ label, paramKey, type = "text" }) => {
  const { params, setParam } = useQueryParams();
  const [val, setVal] = React.useState(params[paramKey] || '');

  React.useEffect(() => {
    setVal(params[paramKey] || '');
  }, [params[paramKey]]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (val !== (params[paramKey] || '')) {
        setParam(paramKey, val || null);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [val, paramKey, setParam, params]);

  return (
    <div className="mb-4">
      <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">{label}</label>
      <input 
        type={type} 
        value={val} 
        onChange={e => setVal(e.target.value)}
        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2 text-sm focus:border-black focus:ring-0 transition-all font-bold"
        placeholder={`Enter ${label}...`}
      />
    </div>
  );
};

const ProductListPage: React.FC = () => {
  const { params } = useQueryParams();
  
  const { data, isLoading, error } = useQuery({
    queryKey: ['products', params],
    queryFn: () => inventoryService.getProducts(params),
  });

  const products = data?.products;
  const metadata = data?.metadata;

  if (isLoading) return <div className="p-8 font-black animate-pulse text-2xl tracking-tighter">Scanning Warehouse...</div>;
  if (error) return <div className="p-8 text-red-500 font-bold">System error loading stock records.</div>;

  const filterSections = [
    {
      title: 'Stock Status',
      paramKey: 'stockStatus',
      options: [
        { label: 'In Stock', value: 'in-stock' },
        { label: 'Low Stock', value: 'low-stock' },
        { label: 'Out of Stock', value: 'out-of-stock' },
      ]
    },
    {
      title: 'Category',
      paramKey: 'category',
      isMulti: true,
      options: [
        { label: 'Slipper', value: 'Slipper' },
        { label: 'Shoe', value: 'Shoe' },
        { label: 'Sandal', value: 'Sandal' },
        { label: 'Boot', value: 'Boot' },
      ]
    },
    {
      title: 'Gender',
      paramKey: 'gender',
      isMulti: true,
      options: [
        { label: 'Men', value: 'Men' },
        { label: 'Women', value: 'Women' },
        { label: 'Kids', value: 'Kids' },
        { label: 'Unisex', value: 'Unisex' },
      ]
    },
    {
      title: 'Common Sizes',
      paramKey: 'size',
      isMulti: true,
      options: [
        { label: 'Size 6', value: '6' },
        { label: 'Size 7', value: '7' },
        { label: 'Size 8', value: '8' },
        { label: 'Size 9', value: '9' },
        { label: 'Size 10', value: '10' },
      ]
    }
  ];

  return (
    <div className="p-8 bg-gray-50/50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter flex items-center gap-4">
            <div className="p-3 bg-black text-white rounded-2xl shadow-xl">
              <Package className="w-8 h-8" />
            </div>
            Inventory
          </h1>
          <p className="text-gray-400 font-bold mt-2 text-lg">Managing {metadata?.total || 0} footwear items.</p>
        </div>
        <Link
          to="/inventory/new"
          className="bg-black text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-gray-800 transition-all shadow-2xl active:scale-95 group"
        >
          <Plus className="w-6 h-6 stroke-[4] group-hover:rotate-90 transition-transform" />
          ADD PRODUCT
        </Link>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4 mb-8">
        <SearchInput 
          placeholder="Search by name, code, brand, sku..." 
          className="flex-1"
        />
        <div className="flex gap-4">
          <FilterDrawer 
            sections={filterSections} 
            customFilters={
              <div className="space-y-6 pt-6 border-t mt-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-black mb-4">Price & Attributes</h3>
                <div className="grid grid-cols-2 gap-4">
                   <FilterInput label="Min Price" paramKey="minPrice" type="number" />
                   <FilterInput label="Max Price" paramKey="maxPrice" type="number" />
                </div>
                <FilterInput label="Size Search" paramKey="size" />
                <FilterInput label="Brand Filter" paramKey="brand" />
              </div>
            }
          />
          <SortDropdown />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-8">
        {products?.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        
        {products?.length === 0 && (
          <div className="col-span-full py-40 bg-white rounded-[40px] border-4 border-dashed border-gray-100 flex flex-col items-center justify-center text-center px-6">
            <div className="p-6 bg-gray-50 rounded-full mb-6">
              <SearchX className="w-16 h-16 text-gray-200" />
            </div>
            <h3 className="text-3xl font-black tracking-tight mb-2 text-gray-900">No matches found</h3>
            <p className="text-gray-400 font-bold text-lg max-w-md mx-auto">
              We couldn't find any products matching your current search or filters.
            </p>
            <button 
              onClick={() => window.location.search = ''}
              className="mt-8 text-black font-black underline underline-offset-8 decoration-4 hover:text-gray-600 transition-colors"
            >
              CLEAR ALL FILTERS
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {metadata && (
        <Pagination 
          total={metadata.total}
          page={metadata.page}
          limit={metadata.limit}
          totalPages={metadata.totalPages}
        />
      )}
    </div>
  );
};

export default ProductListPage;
