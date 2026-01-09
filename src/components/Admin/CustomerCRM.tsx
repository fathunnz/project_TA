import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X, Mail, Phone, MapPin } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Customer, Order } from '../../types';

export default function CustomerCRM() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: ''
  });

  useEffect(() => {
    fetchCustomers();
    fetchOrders();
  }, []);

  const fetchCustomers = async () => {
    const { data } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setCustomers(data);
  };

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*, customer:customers(*), product:products(*)')
      .order('created_at', { ascending: false });
    if (data) setOrders(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingCustomer) {
      const { error } = await supabase
        .from('customers')
        .update(formData)
        .eq('id', editingCustomer.id);

      if (error) {
        alert('Error updating customer');
        return;
      }
    } else {
      const { error } = await supabase
        .from('customers')
        .insert([formData]);

      if (error) {
        alert('Error creating customer');
        return;
      }
    }

    fetchCustomers();
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;

    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (error) {
      alert('Error deleting customer');
      return;
    }

    fetchCustomers();
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      notes: customer.notes
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingCustomer(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      notes: ''
    });
  };

  const getCustomerOrders = (customerId: string) => {
    return orders.filter(o => o.customer_id === customerId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#5D4037]">Customer Relationship Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-[#5D4037] text-white px-4 py-2 rounded-lg hover:bg-[#4E342E] transition"
        >
          <Plus size={20} />
          Add Customer
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-md">
          <p className="text-blue-100 text-sm mb-2">Total Customers</p>
          <p className="text-4xl font-bold">{customers.length}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-md">
          <p className="text-green-100 text-sm mb-2">Total Orders</p>
          <p className="text-4xl font-bold">{orders.length}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-md">
          <p className="text-orange-100 text-sm mb-2">Pending Orders</p>
          <p className="text-4xl font-bold">
            {orders.filter(o => o.status === 'pending').length}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-[#5D4037]">
                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
              </h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">
                  Address
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5D4037] mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
                  rows={3}
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#5D4037] text-white py-2 rounded-lg hover:bg-[#4E342E] transition"
                >
                  {editingCustomer ? 'Update Customer' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-[#5D4037]">Customer Details</h3>
              <button onClick={() => setSelectedCustomer(null)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-[#5D4037] mb-2">{selectedCustomer.name}</h4>
                <div className="space-y-2 text-sm">
                  {selectedCustomer.email && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail size={16} />
                      {selectedCustomer.email}
                    </div>
                  )}
                  {selectedCustomer.phone && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone size={16} />
                      {selectedCustomer.phone}
                    </div>
                  )}
                  {selectedCustomer.address && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin size={16} />
                      {selectedCustomer.address}
                    </div>
                  )}
                </div>
                {selectedCustomer.notes && (
                  <div className="mt-3 p-3 bg-gray-50 rounded">
                    <p className="text-sm font-semibold text-[#5D4037] mb-1">Notes:</p>
                    <p className="text-sm text-gray-600">{selectedCustomer.notes}</p>
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-bold text-[#5D4037] mb-3">Order History</h4>
                <div className="space-y-2">
                  {getCustomerOrders(selectedCustomer.id).map((order) => (
                    <div key={order.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-sm">
                          {order.product?.name || 'Custom Order'}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          order.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : order.status === 'processing'
                            ? 'bg-blue-100 text-blue-800'
                            : order.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('id-ID')}
                      </p>
                      {order.custom_requirements && (
                        <p className="text-xs text-gray-600 mt-1">{order.custom_requirements}</p>
                      )}
                    </div>
                  ))}
                  {getCustomerOrders(selectedCustomer.id).length === 0 && (
                    <p className="text-sm text-gray-500">No orders yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-[#5D4037] text-white">
            <tr>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Contact</th>
              <th className="px-4 py-3 text-center">Orders</th>
              <th className="px-4 py-3 text-left">Joined</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => {
              const customerOrders = getCustomerOrders(customer.id);
              return (
                <tr key={customer.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelectedCustomer(customer)}
                      className="font-semibold text-[#5D4037] hover:text-[#4E342E] text-left"
                    >
                      {customer.name}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm space-y-1">
                      {customer.email && (
                        <div className="flex items-center gap-1 text-gray-600">
                          <Mail size={12} />
                          {customer.email}
                        </div>
                      )}
                      {customer.phone && (
                        <div className="flex items-center gap-1 text-gray-600">
                          <Phone size={12} />
                          {customer.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-semibold">
                      {customerOrders.length}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(customer.created_at).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEdit(customer)}
                        className="p-2 text-yellow-600 hover:bg-yellow-50 rounded"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(customer.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {customers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No customers yet. Add your first customer to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
