import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { billingService } from '../../../services/billing.service';
import { Link } from 'react-router-dom';
import { ReceiptText, Plus, SearchX } from 'lucide-react';
import { useQueryParams } from '../../../shared/hooks/useQueryParams';
import { SearchInput } from '../../../shared/ui/SearchInput';
import { FilterDrawer } from '../../../shared/ui/FilterDrawer';
import { SortDropdown } from '../../../shared/ui/SortDropdown';
import { Pagination } from '../../../shared/ui/Pagination';

const BillListPage: React.FC = () => {
  const { params } = useQueryParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['bills', params],
    queryFn: () => billingService.getBills(params),
  });

  const bills = data?.bills;
  const metadata = data?.metadata;

  if (isLoading) return <div className="p-8 text-2xl font-black animate-pulse tracking-tighter">Retrieving Sales Records...</div>;
  if (error) return <div className="p-8 text-red-500 font-bold">Error loading sales history.</div>;

  const filterSections = [
    {
      title: 'Quick Range',
      paramKey: 'dateRange',
      options: [
        { label: 'Today', value: 'today' },
        { label: 'This Week', value: 'week' },
        { label: 'This Month', value: 'month' },
      ]
    },
    {
      title: 'Amount Filter',
      paramKey: 'amountRange',
      options: [
        { label: 'Under ₹5k', value: '0-5000' },
        { label: '₹5k - ₹20k', value: '5000-20000' },
        { label: 'Above ₹20k', value: '20000+' },
      ]
    }
  ];

  return (
    <div className="p-8 bg-gray-50/50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter flex items-center gap-4">
            <div className="p-3 bg-black text-white rounded-2xl shadow-xl">
              <ReceiptText className="w-8 h-8" />
            </div>
            Sales History
          </h1>
          <p className="text-gray-400 font-bold mt-2 text-lg">Managing {metadata?.total || 0} invoices.</p>
        </div>
        <Link
          to="/billing/new"
          className="bg-black text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-gray-800 transition-all shadow-2xl active:scale-95 group"
        >
          <Plus className="w-6 h-6 stroke-[4] group-hover:rotate-90 transition-transform" />
          NEW SALE
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 mb-8">
        <SearchInput 
          placeholder="Search by bill number, customer name or phone..." 
          className="flex-1"
        />
        <div className="flex gap-4">
          <FilterDrawer sections={filterSections} />
          <SortDropdown />
        </div>
      </div>

      <div className="bg-white border-2 border-gray-100 rounded-[32px] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b-2 border-gray-100">
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Bill No</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Date</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Customer</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Items</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400 text-right">Amount</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-gray-50">
              {bills?.map((bill) => (
                <tr key={bill.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="p-6">
                    <span className="font-black text-sm tracking-tight bg-gray-100 px-3 py-1 rounded-lg group-hover:bg-black group-hover:text-white transition-colors">
                      {bill.billNumber}
                    </span>
                  </td>
                  <td className="p-6 text-sm font-bold text-gray-600">
                    {new Date(bill.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="p-6">
                    <div className="font-black text-gray-900">{bill.customer?.name || 'Walk-in Customer'}</div>
                    <div className="text-xs text-gray-400 font-bold">{bill.customer?.phone || 'No contact'}</div>
                  </td>
                  <td className="p-6 text-sm font-bold text-gray-500">{bill.items.length} items</td>
                  <td className="p-6 text-lg font-black text-right tracking-tighter">₹{bill.totalAmount.toLocaleString()}</td>
                  <td className="p-6 text-sm">
                    <Link 
                      to={`/billing/${bill.id}`} 
                      className="inline-flex items-center gap-2 font-black text-black hover:gap-3 transition-all"
                    >
                      VIEW →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {bills?.length === 0 && (
          <div className="py-32 flex flex-col items-center justify-center text-center px-6">
            <div className="p-6 bg-gray-50 rounded-full mb-6">
              <SearchX className="w-16 h-16 text-gray-200" />
            </div>
            <h3 className="text-2xl font-black tracking-tight mb-2 text-gray-900">No invoices found</h3>
            <p className="text-gray-400 font-bold max-w-sm">
              We couldn't find any sales records matching your current criteria.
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

export default BillListPage;
