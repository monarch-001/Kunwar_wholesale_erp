import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supplierService } from '../../../services/supplier.service';
import { Button } from '../../../shared/ui/button';
import { ArrowLeft, Truck, Phone, MapPin, IndianRupee, FileText, Activity } from 'lucide-react';
import { Card, CardContent } from '../../../shared/ui/card';

export default function SupplierProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'LEDGER' | 'PURCHASES'>('OVERVIEW');

  const { data: supplier, isLoading } = useQuery({
    queryKey: ['supplier', id],
    queryFn: () => supplierService.getSupplierById(id!),
    enabled: !!id,
  });

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!supplier) return <div className="p-6">Supplier not found</div>;

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/suppliers')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-indigo-500" />
              {supplier.name}
            </h1>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {supplier.phone || 'N/A'}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {supplier.address || 'N/A'}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100">
            Make Payment
          </Button>
          <Button onClick={() => navigate(`/purchases/new?supplier=${supplier.id}`)}>
            New Purchase
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          
          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-white border-red-100 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                  <IndianRupee className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Payable Balance</p>
                  <p className="text-2xl font-black text-red-600">₹{Number(supplier.outstandingBalance || 0).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white border-emerald-100 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                  <IndianRupee className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Advance Paid</p>
                  <p className="text-2xl font-black text-emerald-600">₹{Number(supplier.advanceBalance || 0).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <div className="border-b border-slate-200">
            <nav className="-mb-px flex space-x-8">
              {['OVERVIEW', 'LEDGER', 'PURCHASES'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {tab === 'OVERVIEW' && <Activity className="w-4 h-4 inline-block mr-2 mb-0.5" />}
                  {tab === 'LEDGER' && <FileText className="w-4 h-4 inline-block mr-2 mb-0.5" />}
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-xl shadow-sm border min-h-[400px] p-6">
            {activeTab === 'OVERVIEW' && (
              <div className="text-center text-slate-500 py-12">
                <Activity className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Select Ledger or Purchases to view detailed history.</p>
              </div>
            )}
            
            {activeTab === 'LEDGER' && (
              <div className="space-y-4">
                <h3 className="font-bold text-lg">Purchase Ledger</h3>
                {supplier.ledgerEntries && supplier.ledgerEntries.length > 0 ? (
                  <table className="min-w-full divide-y border rounded-lg">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Notes</th>
                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm">
                      {supplier.ledgerEntries.map((entry: any) => (
                        <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap text-slate-600">{new Date(entry.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-900">{entry.entryType.replace('_', ' ')}</td>
                          <td className="px-4 py-3 text-slate-500 text-xs">{entry.notes || '-'}</td>
                          <td className={`px-4 py-3 text-right font-bold ${entry.entryType.includes('PAYMENT') ? 'text-emerald-600' : 'text-red-600'}`}>
                            {entry.entryType.includes('PAYMENT') ? '-' : '+'}₹{Number(entry.amount).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-right font-black text-slate-900">
                            ₹{Number(entry.runningBalance).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-slate-500 italic">No ledger entries found.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
