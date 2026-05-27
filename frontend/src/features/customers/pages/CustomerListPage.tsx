import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { customerService } from '../../../services/customer.service';
import { Link } from 'react-router-dom';
import { Users, Plus, SearchX, Phone, Mail, MapPin } from 'lucide-react';
import { useQueryParams } from '../../../shared/hooks/useQueryParams';
import { SearchInput } from '../../../shared/ui/SearchInput';
import { FilterDrawer } from '../../../shared/ui/FilterDrawer';
import { SortDropdown } from '../../../shared/ui/SortDropdown';
import { Pagination } from '../../../shared/ui/Pagination';

const CustomerListPage: React.FC = () => {
  const { params } = useQueryParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['customers', params],
    queryFn: () => customerService.getCustomers(params),
  });

  const customers = data?.customers;
  const metadata = data?.metadata;

  if (isLoading) return <div className="p-8 text-2xl font-black animate-pulse tracking-tighter">Syncing Customer Database...</div>;
  if (error) return <div className="p-8 text-red-500 font-bold">Error loading customer list.</div>;

  const filterSections = [
    {
      title: 'Status',
      paramKey: 'status',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'Frequent', value: 'frequent' },
      ]
    },
    {
      title: 'Balance',
      paramKey: 'balanceStatus',
      options: [
        { label: 'Has Balance', value: 'pending' },
        { label: 'Clear', value: 'clear' },
      ]
    }
  ];

  return (
    <div className="p-8 bg-gray-50/50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter flex items-center gap-4">
            <div className="p-3 bg-black text-white rounded-2xl shadow-xl">
              <Users className="w-8 h-8" />
            </div>
            Customers
          </h1>
          <p className="text-gray-400 font-bold mt-2 text-lg">Managing {metadata?.total || 0} customer profiles.</p>
        </div>
        <Link
          to="/customers/new"
          className="bg-black text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-gray-800 transition-all shadow-2xl active:scale-95 group"
        >
          <Plus className="w-6 h-6 stroke-[4] group-hover:rotate-90 transition-transform" />
          ADD CUSTOMER
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 mb-8">
        <SearchInput 
          placeholder="Search by name, phone, email, address..." 
          className="flex-1"
        />
        <div className="flex gap-4">
          <FilterDrawer sections={filterSections} />
          <SortDropdown />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-8">
        {customers?.map((customer: any) => (
          <div key={customer.id} className="bg-white border-2 border-gray-100 rounded-[32px] p-8 hover:border-black transition-all group flex flex-col shadow-sm hover:shadow-xl">
            <div className="flex justify-between items-start mb-6">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center group-hover:bg-black transition-colors">
                <span className="text-2xl font-black text-gray-300 group-hover:text-white transition-colors">
                  {customer.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Current Balance</div>
                <div className={`text-2xl font-black tracking-tighter ${customer.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                  ₹{customer.balance.toLocaleString()}
                </div>
              </div>
            </div>

            <h3 className="text-xl font-black tracking-tight text-gray-900 mb-4">{customer.name}</h3>
            
            <div className="space-y-3 mb-8 flex-1">
              <div className="flex items-center gap-3 text-sm font-bold text-gray-500">
                <Phone className="w-4 h-4 text-gray-300" />
                {customer.phone || 'No phone recorded'}
              </div>
              <div className="flex items-center gap-3 text-sm font-bold text-gray-500">
                <Mail className="w-4 h-4 text-gray-300" />
                {customer.email || 'No email recorded'}
              </div>
              <div className="flex items-center gap-3 text-sm font-bold text-gray-500">
                <MapPin className="w-4 h-4 text-gray-300" />
                <span className="truncate">{customer.address || 'No address recorded'}</span>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
              <div className="text-xs font-black text-gray-400">
                {customer._count.bills} ORDERS PLACED
              </div>
              <Link 
                to={`/customers/${customer.id}`}
                className="font-black text-sm text-black underline underline-offset-4 decoration-2 hover:text-gray-500 transition-colors"
              >
                PROFILE →
              </Link>
            </div>
          </div>
        ))}

        {customers?.length === 0 && (
          <div className="col-span-full py-32 bg-white rounded-[40px] border-4 border-dashed border-gray-100 flex flex-col items-center justify-center text-center px-6">
            <div className="p-6 bg-gray-50 rounded-full mb-6">
              <SearchX className="w-16 h-16 text-gray-200" />
            </div>
            <h3 className="text-2xl font-black tracking-tight mb-2 text-gray-900">No customers found</h3>
            <p className="text-gray-400 font-bold max-w-sm">
              We couldn't find any customers matching your current search.
            </p>
          </div>
        )}
      </div>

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

export default CustomerListPage;
