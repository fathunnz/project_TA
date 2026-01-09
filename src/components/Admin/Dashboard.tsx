import { useEffect, useState } from 'react';
import { Package, DollarSign, Users, ShoppingCart, TrendingUp, TrendingDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface Stats {
  totalProducts: number;
  totalRevenue: number;
  totalCustomers: number;
  pendingOrders: number;
  recentSales: Array<{ date: string; amount: number }>;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    pendingOrders: 0,
    recentSales: []
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const { data: products } = await supabase.from('products').select('*');
    const { data: customers } = await supabase.from('customers').select('*');
    const { data: orders } = await supabase.from('orders').select('*').eq('status', 'pending');
    const { data: sales } = await supabase
      .from('sales')
      .select('*')
      .order('sale_date', { ascending: false })
      .limit(30);

    const totalRevenue = sales?.reduce((sum, sale) => sum + Number(sale.total_price), 0) || 0;

    const salesByDate = sales?.reduce((acc, sale) => {
      const date = new Date(sale.sale_date).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });
      const existing = acc.find(item => item.date === date);
      if (existing) {
        existing.amount += Number(sale.total_price);
      } else {
        acc.push({ date, amount: Number(sale.total_price) });
      }
      return acc;
    }, [] as Array<{ date: string; amount: number }>).slice(0, 7).reverse() || [];

    setStats({
      totalProducts: products?.length || 0,
      totalRevenue,
      totalCustomers: customers?.length || 0,
      pendingOrders: orders?.length || 0,
      recentSales: salesByDate
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#5D4037]">Dashboard Overview</h2>

      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2">
            <Package size={32} />
            <TrendingUp size={20} />
          </div>
          <p className="text-blue-100 text-sm">Total Products</p>
          <p className="text-3xl font-bold">{stats.totalProducts}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2">
            <DollarSign size={32} />
            <TrendingUp size={20} />
          </div>
          <p className="text-green-100 text-sm">Total Revenue</p>
          <p className="text-3xl font-bold">Rp {(stats.totalRevenue / 1000000).toFixed(1)}M</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2">
            <Users size={32} />
            <TrendingUp size={20} />
          </div>
          <p className="text-purple-100 text-sm">Total Customers</p>
          <p className="text-3xl font-bold">{stats.totalCustomers}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2">
            <ShoppingCart size={32} />
            {stats.pendingOrders > 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
          </div>
          <p className="text-orange-100 text-sm">Pending Orders</p>
          <p className="text-3xl font-bold">{stats.pendingOrders}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold text-[#5D4037] mb-4">Recent Sales (Last 7 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={stats.recentSales}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString('id-ID')}`} />
            <Legend />
            <Line type="monotone" dataKey="amount" stroke="#5D4037" strokeWidth={2} name="Revenue" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
