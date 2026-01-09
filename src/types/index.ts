export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  model_url: string;
  image_url: string;
  qr_code: string;
  material_info: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  product_id: string;
  quantity: number;
  custom_requirements: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  created_at: string;
  customer?: Customer;
  product?: Product;
}

export interface Sale {
  id: string;
  product_id: string;
  customer_id: string;
  quantity: number;
  total_price: number;
  payment_type: 'cash' | 'credit';
  payment_status: 'paid' | 'partial' | 'unpaid';
  amount_paid: number;
  sale_date: string;
  created_at: string;
  product?: Product;
  customer?: Customer;
}

export interface FinancialRecord {
  id: string;
  type: 'receivable' | 'payable' | 'revenue' | 'expense';
  amount: number;
  description: string;
  related_sale_id?: string;
  status: 'pending' | 'paid' | 'overdue';
  due_date?: string;
  created_at: string;
}
