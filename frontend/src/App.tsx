import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from './features/auth/pages/LoginPage';
import SignupPage from './features/auth/pages/SignupPage';
import DashboardPage from './features/dashboard/pages/DashboardPage';
import ProductListPage from './features/inventory/pages/ProductListPage';
import CreateProductPage from './features/inventory/pages/CreateProductPage';
import EditProductPage from './features/inventory/pages/EditProductPage';
import ProductDetailPage from './features/inventory/pages/ProductDetailPage';
import LabelScannerPage from './features/inventory/pages/LabelScannerPage';
import BillingPage from './features/billing/pages/BillingPage';
import BillListPage from './features/billing/pages/BillListPage';
import CustomerListPage from './features/customers/pages/CustomerListPage';
import CustomerProfilePage from './features/customers/pages/CustomerProfilePage';
import SupplierListPage from './features/suppliers/pages/SupplierListPage';
import SupplierProfilePage from './features/suppliers/pages/SupplierProfilePage';
import OcrImportPage from './features/ocr/pages/OcrImportPage';
import PacksList from './features/packs/pages/PacksList';
import PackForm from './features/packs/pages/PackForm';
import PurchaseListPage from './features/purchases/pages/PurchaseListPage';
import PurchaseEntryPage from './features/purchases/pages/PurchaseEntryPage';
import PaymentsDashboard from './features/payments/pages/PaymentsDashboard';
import { useAuthStore } from './store/useAuthStore';
import { LayoutDashboard, Package, LogOut, ReceiptText, Users, Truck, Wallet, ScanLine, Box } from 'lucide-react';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-black text-white p-6 flex flex-col">
        <div className="mb-10">
          <h1 className="text-xl font-bold tracking-tight">FootwearFlow</h1>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">ERP & Inventory</p>
        </div>
        
        <nav className="flex-1 space-y-2">
          <Link to="/dashboard" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link to="/billing" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
            <ReceiptText className="w-5 h-5" />
            <span>Sales & Billing</span>
          </Link>
          <Link to="/inventory" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
            <Package className="w-5 h-5" />
            <span>Inventory</span>
          </Link>
          <Link to="/inventory/scan" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors text-indigo-400">
            <ScanLine className="w-5 h-5" />
            <span>Label Scanner</span>
          </Link>
          <Link to="/packs" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
            <Box className="w-5 h-5" />
            <span>Packages & Sets</span>
          </Link>
          <Link to="/ocr-import" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors text-blue-400">
            <ScanLine className="w-5 h-5" />
            <span>OCR Bill Import</span>
          </Link>
          <Link to="/customers" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
            <Users className="w-5 h-5" />
            <span>Customers</span>
          </Link>
          <Link to="/suppliers" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
            <Truck className="w-5 h-5" />
            <span>Suppliers</span>
          </Link>
          <Link to="/payments" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
            <Wallet className="w-5 h-5" />
            <span>Payments & Cash</span>
          </Link>
        </nav>

        <div className="pt-6 border-t border-gray-800">
          <div className="mb-4">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-gray-400">{user?.role}</p>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-3 p-3 w-full rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <ProductListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/new"
          element={
            <ProtectedRoute>
              <CreateProductPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/scan"
          element={
            <ProtectedRoute>
              <LabelScannerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/:id"
          element={
            <ProtectedRoute>
              <ProductDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/:id/edit"
          element={
            <ProtectedRoute>
              <EditProductPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/packs"
          element={
            <ProtectedRoute>
              <PacksList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/packs/new"
          element={
            <ProtectedRoute>
              <PackForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing"
          element={
            <ProtectedRoute>
              <BillListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing/new"
          element={
            <ProtectedRoute>
              <BillingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ocr-import"
          element={
            <ProtectedRoute>
              <OcrImportPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <CustomerListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/:id"
          element={
            <ProtectedRoute>
              <CustomerProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <SupplierListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/suppliers/:id"
          element={
            <ProtectedRoute>
              <SupplierProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchases"
          element={
            <ProtectedRoute>
              <PurchaseListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchases/new"
          element={
            <ProtectedRoute>
              <PurchaseEntryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute>
              <PaymentsDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;
