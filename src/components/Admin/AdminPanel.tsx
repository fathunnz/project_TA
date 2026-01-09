import { useState } from 'react';
import { LogOut, Package, DollarSign, TrendingUp, Users, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ProductManagement from './ProductManagement';
import FinancialModule from './FinancialModule';
import DemandForecasting from './DemandForecasting';
import CustomerCRM from './CustomerCRM';
import Dashboard from './Dashboard';

export default function AdminPanel() {
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'financial' | 'forecasting' | 'crm'>('dashboard');

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      alert('Error signing out');
    }
  };

  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products' as const, label: 'Products', icon: Package },
    { id: 'financial' as const, label: 'Financial', icon: DollarSign },
    { id: 'forecasting' as const, label: 'Forecasting', icon: TrendingUp },
    { id: 'crm' as const, label: 'CRM', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5DC]">
      <nav className="bg-[#5D4037] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Nizar Mebel - Admin Panel</h1>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded transition"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <div className="flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 font-semibold transition ${
                      activeTab === tab.id
                        ? 'bg-[#5D4037] text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={20} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'products' && <ProductManagement />}
            {activeTab === 'financial' && <FinancialModule />}
            {activeTab === 'forecasting' && <DemandForecasting />}
            {activeTab === 'crm' && <CustomerCRM />}
          </div>
        </div>
      </div>
    </div>
  );
}
