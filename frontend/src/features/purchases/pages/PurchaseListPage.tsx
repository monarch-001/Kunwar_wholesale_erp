import { useQuery } from '@tanstack/react-query';
import { purchaseService } from '../../../services/purchase.service';
import { Button } from '../../../shared/ui/button';
import { Plus, Truck, Calendar, Hash, IndianRupee } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PurchaseListPage() {
  const navigate = useNavigate();
  const { data: purchases, isLoading } = useQuery({
    queryKey: ['purchases'],
    queryFn: purchaseService.getPurchases
  });

  if (isLoading) return <div className="p-8">Loading purchases...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Purchase Orders</h1>
          <p className="text-slate-500 text-sm">Track inventory restocking and supplier invoices.</p>
        </div>
        <Button onClick={() => navigate('/purchases/new')} className="gap-2">
          <Plus className="w-4 h-4" />
          New Purchase
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Supplier</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice #</th>
              <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Total Amount</th>
              <th className="px-6 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {purchases?.map((purchase: any) => (
              <tr key={purchase.id} className="hover:bg-slate-50 transition-colors cursor-pointer">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {new Date(purchase.purchaseDate).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-indigo-500" />
                    <span className="font-medium text-slate-900">{purchase.supplier?.name || 'Unknown'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-slate-400" />
                    {purchase.invoiceNumber || 'N/A'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1 font-bold text-slate-900">
                    <IndianRupee className="w-3 h-3" />
                    {Number(purchase.totalAmount).toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                    purchase.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 
                    purchase.status === 'PARTIAL' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {purchase.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {purchases?.length === 0 && (
          <div className="text-center py-12">
            <Truck className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 italic">No purchases recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
