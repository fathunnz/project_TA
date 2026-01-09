import { useState, useEffect } from 'react';
import { ArrowRight, Search, Scan, ShoppingCart } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import ProductCatalog from './ProductCatalog';
import ProductAR from './ProductAR';
import QRScanner from './QRScanner';
import OrderForm from './OrderForm';

export default function Storefront() {
  const [view, setView] = useState<'home' | 'catalog' | 'ar' | 'scanner' | 'order'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setProducts(data);
  };

  const handleViewInAR = (product: Product) => {
    setSelectedProduct(product);
    setView('ar');
  };

  return (
    <div className="min-h-screen bg-[#F5F5DC]">
      <nav className="bg-[#5D4037] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Nizar Mebel</h1>
          <div className="flex gap-4">
            <button
              onClick={() => setView('home')}
              className="hover:bg-white/10 px-4 py-2 rounded transition"
            >
              Home
            </button>
            <button
              onClick={() => setView('catalog')}
              className="hover:bg-white/10 px-4 py-2 rounded transition flex items-center gap-2"
            >
              <Search size={18} />
              Catalog
            </button>
            <button
              onClick={() => setView('scanner')}
              className="hover:bg-white/10 px-4 py-2 rounded transition flex items-center gap-2"
            >
              <Scan size={18} />
              QR Scanner
            </button>
            <button
              onClick={() => setView('order')}
              className="bg-white text-[#5D4037] hover:bg-gray-100 px-4 py-2 rounded transition flex items-center gap-2"
            >
              <ShoppingCart size={18} />
              Order Custom
            </button>
          </div>
        </div>
      </nav>

      {view === 'home' && (
        <div className="max-w-7xl mx-auto px-4 py-16">
          <section className="text-center mb-16">
            <h2 className="text-5xl font-bold text-[#5D4037] mb-4">
              Craftsmanship Meets Innovation
            </h2>
            <p className="text-xl text-gray-700 mb-8">
              Experience our furniture in your space with AR technology
            </p>
            <button
              onClick={() => setView('catalog')}
              className="bg-[#5D4037] text-white px-8 py-3 rounded-lg text-lg hover:bg-[#4E342E] transition flex items-center gap-2 mx-auto"
            >
              Explore Products
              <ArrowRight size={20} />
            </button>
          </section>

          <section className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white p-8 rounded-lg shadow-md text-center">
              <div className="w-16 h-16 bg-[#5D4037] rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="text-white" size={32} />
              </div>
              <h3 className="text-xl font-bold text-[#5D4037] mb-2">Browse Catalog</h3>
              <p className="text-gray-600">
                Explore our collection of handcrafted furniture
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md text-center">
              <div className="w-16 h-16 bg-[#5D4037] rounded-full flex items-center justify-center mx-auto mb-4">
                <Scan className="text-white" size={32} />
              </div>
              <h3 className="text-xl font-bold text-[#5D4037] mb-2">AR Preview</h3>
              <p className="text-gray-600">
                View products in your room using augmented reality
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md text-center">
              <div className="w-16 h-16 bg-[#5D4037] rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="text-white" size={32} />
              </div>
              <h3 className="text-xl font-bold text-[#5D4037] mb-2">Custom Orders</h3>
              <p className="text-gray-600">
                Request custom furniture tailored to your needs
              </p>
            </div>
          </section>

          <section className="bg-white rounded-lg shadow-md p-8">
            <h3 className="text-3xl font-bold text-[#5D4037] mb-6 text-center">
              Featured Products
            </h3>
            <div className="grid md:grid-cols-4 gap-6">
              {products.slice(0, 4).map((product) => (
                <div key={product.id} className="border rounded-lg overflow-hidden hover:shadow-lg transition">
                  <img
                    src={product.image_url || 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg'}
                    alt={product.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <h4 className="font-bold text-[#5D4037] mb-2">{product.name}</h4>
                    <p className="text-gray-600 text-sm mb-2">{product.category}</p>
                    <p className="text-lg font-bold text-[#5D4037]">
                      Rp {product.price.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {view === 'catalog' && (
        <ProductCatalog products={products} onViewInAR={handleViewInAR} />
      )}

      {view === 'ar' && selectedProduct && (
        <ProductAR product={selectedProduct} onBack={() => setView('catalog')} />
      )}

      {view === 'scanner' && <QRScanner onBack={() => setView('home')} />}

      {view === 'order' && <OrderForm onBack={() => setView('home')} />}

      <footer className="bg-[#212121] text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-lg font-bold mb-2">Nizar Mebel</p>
          <p className="text-gray-400">Premium Handcrafted Furniture</p>
        </div>
      </footer>
    </div>
  );
}
