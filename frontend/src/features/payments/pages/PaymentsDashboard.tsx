import { useQuery } from '@tanstack/react-query';
import { reportService } from '../../../services/report.service';
import { paymentService } from '../../../services/payment.service';
import { Card, CardContent } from '../../../shared/ui/card';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Clock, CheckCircle2, AlertCircle, IndianRupee, FileText, Activity } from 'lucide-react';
import { Button } from '../../../shared/ui/button';

export default function PaymentsDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['financial-stats'],
    queryFn: () => reportService.getDashboardStats(),
  });

  const { data: recentPayments } = useQuery({
    queryKey: ['recent-payments'],
    queryFn: () => paymentService.getTransactions({ limit: 10 }),
  });


  if (statsLoading) return <div className="p-8 animate-pulse font-bold">Calculating financial position...</div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 flex items-center gap-3">
            <Wallet className="w-8 h-8 text-indigo-600" />
            Payments & Cash Flow
          </h1>
          <p className="text-slate-500 font-medium">Real-time overview of your business's financial health.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-white">Export Report</Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700">Receive Payment</Button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-none shadow-sm overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-emerald-50 rounded-lg">
                <ArrowUpCircle className="w-6 h-6 text-emerald-600" />
              </div>
              <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">TOTAL SALES</span>
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Revenue</p>
            <h3 className="text-2xl font-black text-slate-900">₹{stats?.sales?.thisMonth?.toLocaleString() || 0}</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold">THIS MONTH</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-none shadow-sm overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-red-50 rounded-lg">
                <ArrowDownCircle className="w-6 h-6 text-red-600" />
              </div>
              <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">TOTAL PURCHASES</span>
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Outflow</p>
            <h3 className="text-2xl font-black text-slate-900">₹{stats?.finance?.totalPurchases?.toLocaleString() || 0}</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold">LIFETIME</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-none shadow-sm overflow-hidden border-l-4 border-amber-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-amber-50 rounded-lg">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">RECEIVABLE</span>
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Customer Outstanding</p>
            <h3 className="text-2xl font-black text-amber-600">₹{stats?.finance?.totalOutstanding?.toLocaleString() || 0}</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold">COLLECTION PENDING</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-none shadow-sm overflow-hidden border-l-4 border-indigo-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">PAYABLE</span>
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Supplier Outstanding</p>
            <h3 className="text-2xl font-black text-indigo-600">₹{stats?.finance?.totalPayable?.toLocaleString() || 0}</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold">TO BE PAID</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-500" />
              Recent Transactions
            </h2>
            <Button variant="ghost" className="text-indigo-600 font-bold">View All</Button>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Entity</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentPayments?.map((payment: any) => (
                  <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-500">
                      {new Date(payment.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900">{payment.customer?.name || payment.supplier?.name}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{payment.customer ? 'Customer' : 'Supplier'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${payment.customer ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                        {payment.customer ? 'INFLOW' : 'OUTFLOW'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1 font-black text-slate-900">
                        <IndianRupee className="w-3 h-3" />
                        {Number(payment.amount).toLocaleString()}
                      </div>
                    </td>
                  </tr>
                ))}
                {recentPayments?.length === 0 && (
                   <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">No recent transactions found.</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Reports / Actions */}
        <div className="space-y-6">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            Financial Reports
          </h2>
          
          <div className="grid grid-cols-1 gap-4">
             <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-1 border-2 border-slate-100 hover:border-indigo-500 bg-white rounded-2xl transition-all">
                <span className="font-black text-slate-900">Outstanding Receivables</span>
                <span className="text-xs text-slate-500 font-medium">Detailed list of customers who owe you.</span>
             </Button>

             <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-1 border-2 border-slate-100 hover:border-indigo-500 bg-white rounded-2xl transition-all">
                <span className="font-black text-slate-900">Payables Aging</span>
                <span className="text-xs text-slate-500 font-medium">Restock bills categorized by due date.</span>
             </Button>

             <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-1 border-2 border-slate-100 hover:border-indigo-500 bg-white rounded-2xl transition-all">
                <span className="font-black text-slate-900">Inventory Valuation</span>
                <span className="text-xs text-slate-500 font-medium">Current stock value based on avg purchase price.</span>
             </Button>
          </div>

          <Card className="bg-indigo-600 text-white border-none shadow-xl rounded-2xl">
            <CardContent className="p-6">
               <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-indigo-500 rounded-lg">
                    <AlertCircle className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-black tracking-tight">Financial Health Tip</h3>
               </div>
               <p className="text-sm font-medium text-indigo-100 leading-relaxed">
                  Your "Supplier Outstanding" has increased by 12% this week. Consider settling high-interest bills first.
               </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
