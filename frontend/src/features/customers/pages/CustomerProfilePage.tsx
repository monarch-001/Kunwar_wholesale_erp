import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { customerService } from '../../../services/customer.service';
import { PaymentEntryModal } from '../../payments/components/PaymentEntryModal';
import { Button } from '../../../shared/ui/button';
import { ArrowLeft, User, Phone, MapPin, IndianRupee, FileText, Activity } from 'lucide-react';
import { Card, CardContent } from '../../../shared/ui/card';

export default function CustomerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'LEDGER' | 'BILLS'>('OVERVIEW');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const { data: customer, refetch } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => customerService.getCustomerById(id!),
    enabled: !!id,
  });

  if (!customer) return <div className="p-6">Loading...</div>;

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/customers')} className="p-2 hover:bg-slate-100 rounded-full">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-500" />
              {customer.name}
            </h1>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {customer.phone || 'N/A'}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {customer.address || 'N/A'}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100" onClick={() => setIsPaymentModalOpen(true)}>
            Receive Payment
          </Button>
          <Button onClick={() => navigate(`/billing?customer=${customer.id}`)}>
            New Bill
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
                  <p className="text-xs font-bold text-slate-500 uppercase">Outstanding Balance</p>
                  <p className="text-2xl font-black text-red-600">₹{Number(customer.outstandingBalance || 0).toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white border-emerald-100 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                  <IndianRupee className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Advance Balance</p>
                  <p className="text-2xl font-black text-emerald-600">₹{Number(customer.advanceBalance || 0).toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <div className="border-b border-slate-200">
            <nav className="-mb-px flex space-x-8">
              {['OVERVIEW', 'LEDGER', 'BILLS'].map((tab) => (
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
                <p>Select Ledger or Bills to view detailed history.</p>
              </div>
            )}
            
            {activeTab === 'LEDGER' && (
              <div className="space-y-4">
                <h3 className="font-bold text-lg">Ledger Timeline</h3>
                {customer.ledgerEntries && (customer.ledgerEntries as any[]).length > 0 ? (
                  <table className="min-w-full divide-y border rounded-lg">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Notes</th>
                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase">Running Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm">
                      {(customer.ledgerEntries as any[]).map((entry: any) => (
                        <tr key={entry.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 whitespace-nowrap text-slate-600">{new Date(entry.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-900">{entry.entryType.replace('_', ' ')}</td>
                          <td className="px-4 py-3 text-slate-500 text-xs">{entry.notes || '-'}</td>
                          <td className={`px-4 py-3 text-right font-bold ${entry.entryType.includes('PAYMENT') ? 'text-emerald-600' : 'text-red-600'}`}>
                            {entry.entryType.includes('PAYMENT') ? '-' : '+'}₹{Number(entry.amount).toFixed(2)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-right font-black text-slate-900">
                            ₹{Number(entry.runningBalance).toFixed(2)}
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

      <PaymentEntryModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        entityId={customer.id}
        entityType="CUSTOMER"
        entityName={customer.name}
        outstandingBalance={Number(customer.outstandingBalance || 0)}
        onSuccess={refetch}
      />
    </div>
  );
}
