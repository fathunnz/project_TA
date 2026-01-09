import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface OrderFormProps {
  onBack: () => void;
}

export default function OrderForm({ onBack }: OrderFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    requirements: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .insert([{
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        notes: `Custom order request: ${formData.requirements}`
      }])
      .select()
      .single();

    if (customerError || !customer) {
      alert('Error submitting order. Please try again.');
      return;
    }

    const { error: orderError } = await supabase
      .from('orders')
      .insert([{
        customer_id: customer.id,
        product_id: null,
        quantity: 1,
        custom_requirements: formData.requirements,
        status: 'pending'
      }]);

    if (orderError) {
      alert('Error submitting order. Please try again.');
      return;
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="text-white" size={32} />
          </div>
          <h2 className="text-3xl font-bold text-[#5D4037] mb-4">Order Submitted!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for your custom order request. Our team will contact you shortly to discuss
            your requirements and provide a quotation.
          </p>
          <button
            onClick={onBack}
            className="bg-[#5D4037] text-white px-8 py-3 rounded-lg hover:bg-[#4E342E] transition"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#5D4037] hover:text-[#4E342E] mb-6 font-semibold"
      >
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-[#5D4037] mb-6">Custom Order Request</h2>
        <p className="text-gray-600 mb-8">
          Tell us about your custom furniture needs and we'll create something perfect for you.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-[#5D4037] mb-2">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#5D4037] mb-2">
              Email *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#5D4037] mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
              placeholder="+62 812 3456 7890"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#5D4037] mb-2">
              Delivery Address *
            </label>
            <textarea
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
              rows={3}
              placeholder="Your complete address"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#5D4037] mb-2">
              Custom Requirements *
            </label>
            <textarea
              required
              value={formData.requirements}
              onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
              rows={5}
              placeholder="Describe your custom furniture requirements (dimensions, materials, design preferences, etc.)"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#5D4037] text-white py-3 rounded-lg text-lg font-semibold hover:bg-[#4E342E] transition"
          >
            Submit Order Request
          </button>
        </form>
      </div>
    </div>
  );
}
