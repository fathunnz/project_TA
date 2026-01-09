import { useEffect, useState } from 'react';
import { Plus, X, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Sale, Product, Customer, FinancialRecord } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function FinancialModule() {
  const [activeTab, setActiveTab] = useState<'sales' | 'receivable' | 'payable'>('sales');
  const [sales, setSales] = useState<Sale[]>([]);
  const [financialRecords, setFinancialRecords] = useState<FinancialRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [saleForm, setSaleForm] = useState({
    product_id: '',
    customer_id: '',
    quantity: 1,
    payment_type: 'cash' as 'cash' | 'credit',
    payment_status: 'paid' as 'paid' | 'partial' | 'unpaid',
    amount_paid: 0
  });
  const [recordForm, setRecordForm] = useState({
    type: 'receivable' as 'receivable' | 'payable' | 'revenue' | 'expense',
    amount: 0,
    description: '',
    status: 'pending' as 'pending' | 'paid' | 'overdue',
    due_date: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: salesData } = await supabase
      .from('sales')
      .select('*, product:products(*), customer:customers(*)')
      .order('sale_date', { ascending: false });

    const { data: recordsData } = await supabase
      .from('financial_records')
      .select('*')
      .order('created_at', { ascending: false });

    const { data: productsData } = await supabase.from('products').select('*');
    const { data: customersData } = await supabase.from('customers').select('*');

    if (salesData) setSales(salesData);
    if (recordsData) setFinancialRecords(recordsData);
    if (productsData) setProducts(productsData);
    if (customersData) setCustomers(customersData);
  };

  const handleSaleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const selectedProduct = products.find(p => p.id === saleForm.product_id);
    if (!selectedProduct) return;

    const totalPrice = selectedProduct.price * saleForm.quantity;

    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .insert([{
        ...saleForm,
        total_price: totalPrice,
        sale_date: new Date().toISOString()
      }])
      .select()
      .single();

    if (saleError || !sale) {
      alert('Error recording sale');
      return;
    }

    await supabase
      .from('products')
      .update({ stock: selectedProduct.stock - saleForm.quantity })
      .eq('id', saleForm.product_id);

    if (saleForm.payment_type === 'credit' && saleForm.payment_status !== 'paid') {
      await supabase.from('financial_records').insert([{
        type: 'receivable',
        amount: totalPrice - saleForm.amount_paid,
        description: `Credit sale for ${selectedProduct.name}`,
        related_sale_id: sale.id,
        status: 'pending',
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }]);
    }

    await supabase.from('financial_records').insert([{
      type: 'revenue',
      amount: saleForm.amount_paid,
      description: `Sale: ${selectedProduct.name}`,
      related_sale_id: sale.id,
      status: 'paid'
    }]);

    fetchData();
    setShowSaleForm(false);
    resetSaleForm();
  };

  const handleRecordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.from('financial_records').insert([recordForm]);

    if (error) {
      alert('Error creating record');
      return;
    }

    fetchData();
    setShowRecordForm(false);
    resetRecordForm();
  };

  const resetSaleForm = () => {
    setSaleForm({
      product_id: '',
      customer_id: '',
      quantity: 1,
      payment_type: 'cash',
      payment_status: 'paid',
      amount_paid: 0
    });
  };

  const resetRecordForm = () => {
    setRecordForm({
      type: 'receivable',
      amount: 0,
      description: '',
      status: 'pending',
      due_date: ''
    });
  };

  const totalReceivable = financialRecords
    .filter(r => r.type === 'receivable' && r.status !== 'paid')
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const totalPayable = financialRecords
    .filter(r => r.type === 'payable' && r.status !== 'paid')
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const totalRevenue = financialRecords
    .filter(r => r.type === 'revenue')
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const paymentTypeData = [
    { name: 'Cash', value: sales.filter(s => s.payment_type === 'cash').length },
    { name: 'Credit', value: sales.filter(s => s.payment_type === 'credit').length }
  ];

  const COLORS = ['#5D4037', '#8D6E63'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#5D4037]">Financial Management</h2>
        <button
          onClick={() => setShowSaleForm(true)}
          className="flex items-center gap-2 bg-[#5D4037] text-white px-4 py-2 rounded-lg hover:bg-[#4E342E] transition"
        >
          <Plus size={20} />
          Record Sale
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="text-green-600" size={32} />
            <DollarSign className="text-green-600" size={24} />
          </div>
          <p className="text-gray-600 text-sm">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600">Rp {totalRevenue.toLocaleString('id-ID')}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="text-blue-600" size={32} />
            <DollarSign className="text-blue-600" size={24} />
          </div>
          <p className="text-gray-600 text-sm">Accounts Receivable (Piutang)</p>
          <p className="text-2xl font-bold text-blue-600">Rp {totalReceivable.toLocaleString('id-ID')}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2">
            <TrendingDown className="text-red-600" size={32} />
            <DollarSign className="text-red-600" size={24} />
          </div>
          <p className="text-gray-600 text-sm">Accounts Payable (Hutang)</p>
          <p className="text-2xl font-bold text-red-600">Rp {totalPayable.toLocaleString('id-ID')}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-bold text-[#5D4037] mb-4">Payment Type Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={paymentTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {paymentTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-bold text-[#5D4037] mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => setShowSaleForm(true)}
              className="w-full bg-[#5D4037] text-white py-3 rounded-lg hover:bg-[#4E342E] transition"
            >
              Record New Sale
            </button>
            <button
              onClick={() => {
                setRecordForm({ ...recordForm, type: 'receivable' });
                setShowRecordForm(true);
              }}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Add Receivable
            </button>
            <button
              onClick={() => {
                setRecordForm({ ...recordForm, type: 'payable' });
                setShowRecordForm(true);
              }}
              className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition"
            >
              Add Payable
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <div className="flex">
          {['sales', 'receivable', 'payable'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as typeof activeTab)}
              className={`px-6 py-3 font-semibold transition ${
                activeTab === tab
                  ? 'border-b-2 border-[#5D4037] text-[#5D4037]'
                  : 'text-gray-600 hover:text-[#5D4037]'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'sales' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-[#5D4037] text-white">
              <tr>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-center">Qty</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-center">Payment</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {new Date(sale.sale_date).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-4 py-3">{sale.product?.name || 'N/A'}</td>
                  <td className="px-4 py-3">{sale.customer?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-center">{sale.quantity}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    Rp {Number(sale.total_price).toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded text-xs ${
                      sale.payment_type === 'cash' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {sale.payment_type.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded text-xs ${
                      sale.payment_status === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : sale.payment_status === 'partial'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {sale.payment_status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'receivable' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-[#5D4037] text-white">
              <tr>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Due Date</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {financialRecords
                .filter(r => r.type === 'receivable')
                .map((record) => (
                  <tr key={record.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{record.description}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      Rp {Number(record.amount).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {record.due_date ? new Date(record.due_date).toLocaleDateString('id-ID') : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        record.status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : record.status === 'overdue'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {record.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'payable' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-[#5D4037] text-white">
              <tr>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Due Date</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {financialRecords
                .filter(r => r.type === 'payable')
                .map((record) => (
                  <tr key={record.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{record.description}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      Rp {Number(record.amount).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {record.due_date ? new Date(record.due_date).toLocaleDateString('id-ID') : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        record.status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : record.status === 'overdue'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {record.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {showSaleForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-[#5D4037]">Record Sale</h3>
              <button onClick={() => setShowSaleForm(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSaleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Product *</label>
                <select
                  required
                  value={saleForm.product_id}
                  onChange={(e) => setSaleForm({ ...saleForm, product_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                >
                  <option value="">Select Product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} - Rp {product.price.toLocaleString('id-ID')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Customer *</label>
                <select
                  required
                  value={saleForm.customer_id}
                  onChange={(e) => setSaleForm({ ...saleForm, customer_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                >
                  <option value="">Select Customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Quantity *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={saleForm.quantity}
                  onChange={(e) => setSaleForm({ ...saleForm, quantity: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Payment Type *</label>
                <select
                  value={saleForm.payment_type}
                  onChange={(e) => setSaleForm({ ...saleForm, payment_type: e.target.value as 'cash' | 'credit' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                >
                  <option value="cash">Cash</option>
                  <option value="credit">Credit</option>
                </select>
              </div>

              {saleForm.payment_type === 'credit' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-[#5D4037] mb-2">Payment Status *</label>
                    <select
                      value={saleForm.payment_status}
                      onChange={(e) => setSaleForm({ ...saleForm, payment_status: e.target.value as 'paid' | 'partial' | 'unpaid' })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                    >
                      <option value="paid">Paid</option>
                      <option value="partial">Partial</option>
                      <option value="unpaid">Unpaid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#5D4037] mb-2">Amount Paid *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={saleForm.amount_paid}
                      onChange={(e) => setSaleForm({ ...saleForm, amount_paid: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowSaleForm(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#5D4037] text-white py-2 rounded-lg hover:bg-[#4E342E] transition"
                >
                  Record Sale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRecordForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-[#5D4037]">Add Financial Record</h3>
              <button onClick={() => setShowRecordForm(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleRecordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Type *</label>
                <select
                  value={recordForm.type}
                  onChange={(e) => setRecordForm({ ...recordForm, type: e.target.value as typeof recordForm.type })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                >
                  <option value="receivable">Receivable (Piutang)</option>
                  <option value="payable">Payable (Hutang)</option>
                  <option value="revenue">Revenue</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Amount *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={recordForm.amount}
                  onChange={(e) => setRecordForm({ ...recordForm, amount: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Description *</label>
                <textarea
                  required
                  value={recordForm.description}
                  onChange={(e) => setRecordForm({ ...recordForm, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Status *</label>
                <select
                  value={recordForm.status}
                  onChange={(e) => setRecordForm({ ...recordForm, status: e.target.value as typeof recordForm.status })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">Due Date</label>
                <input
                  type="date"
                  value={recordForm.due_date}
                  onChange={(e) => setRecordForm({ ...recordForm, due_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowRecordForm(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#5D4037] text-white py-2 rounded-lg hover:bg-[#4E342E] transition"
                >
                  Add Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
