import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportService } from '../../../services/report.service';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  IndianRupee, 
  ArrowRight,
  ShoppingCart,
  ReceiptText
} from 'lucide-react';
import { Link } from 'react-router-dom';

const DashboardPage: React.FC = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: reportService.getDashboardStats,
  });

  if (isLoading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Business Overview</h1>
        <p className="text-gray-500 text-sm">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-gray-500">Today's Sales</span>
          </div>
          <p className="text-2xl font-black">₹{stats?.sales?.today?.toFixed(2)}</p>
          <p className="text-xs text-green-600 font-bold mt-1">+12% from yesterday</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-gray-500">Monthly Revenue</span>
          </div>
          <p className="text-2xl font-black">₹{stats?.sales?.thisMonth?.toFixed(2)}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-gray-500">Low Stock Items</span>
          </div>
          <p className="text-2xl font-black">{stats?.inventory?.lowStockCount}</p>
          <Link to="/inventory" className="text-xs text-orange-600 font-bold mt-1 hover:underline">View items →</Link>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <IndianRupee className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-gray-500">Total Outstanding</span>
          </div>
          <p className="text-2xl font-black">₹{stats?.finance?.totalOutstanding?.toFixed(2)}</p>
          <Link to="/customers" className="text-xs text-red-600 font-bold mt-1 hover:underline">View ledgers →</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock List */}
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="font-bold flex items-center gap-2">
              <Package className="w-5 h-5" />
              Low Stock Alerts
            </h2>
            <Link to="/inventory" className="text-sm text-gray-400 hover:text-black">View All</Link>
          </div>
          <div className="divide-y">
            {stats?.inventory?.lowStockItems?.map((item: any, i: number) => (
              <div key={i} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                <div>
                  <p className="font-bold text-sm">{item.name}</p>
                  <p className="text-xs text-gray-500">Size: {item.size}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-red-500">{item.stock} left</p>
                  <p className="text-[10px] text-gray-400">Needs restock</p>
                </div>
              </div>
            ))}
            {stats?.inventory?.lowStockItems?.length === 0 && (
              <div className="p-10 text-center text-gray-400">All items are well stocked!</div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
           <Link to="/billing/new" className="bg-black text-white p-8 rounded-2xl flex flex-col justify-between hover:bg-gray-800 transition-all group">
              <ReceiptText className="w-8 h-8 mb-4" />
              <div>
                <h3 className="font-bold text-lg">New Sale</h3>
                <p className="text-gray-400 text-xs mt-1 flex items-center gap-1 group-hover:gap-2 transition-all">
                  Create a bill <ArrowRight className="w-3 h-3" />
                </p>
              </div>
           </Link>
           <Link to="/inventory/new" className="bg-white border-2 border-black p-8 rounded-2xl flex flex-col justify-between hover:bg-gray-50 transition-all group">
              <Package className="w-8 h-8 mb-4" />
              <div>
                <h3 className="font-bold text-lg">Add Product</h3>
                <p className="text-gray-500 text-xs mt-1 flex items-center gap-1 group-hover:gap-2 transition-all">
                  Update inventory <ArrowRight className="w-3 h-3" />
                </p>
              </div>
           </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
