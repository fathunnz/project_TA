import { useState } from 'react';
import { Box, Filter } from 'lucide-react';
import { Product } from '../types';

interface ProductCatalogProps {
  products: Product[];
  onViewInAR: (product: Product) => void;
}

export default function ProductCatalog({ products, onViewInAR }: ProductCatalogProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const filteredProducts = products.filter((product) => {
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-4xl font-bold text-[#5D4037] mb-8">Product Catalog</h2>

      <div className="mb-8 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={20} className="text-[#5D4037]" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5D4037] bg-white"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition group"
          >
            <div className="relative">
              <img
                src={product.image_url || 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg'}
                alt={product.name}
                className="w-full h-56 object-cover"
              />
              {product.model_url && (
                <button
                  onClick={() => onViewInAR(product)}
                  className="absolute top-2 right-2 bg-[#5D4037] text-white p-2 rounded-full hover:bg-[#4E342E] transition opacity-0 group-hover:opacity-100"
                  title="View in AR"
                >
                  <Box size={20} />
                </button>
              )}
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-[#5D4037] text-lg">{product.name}</h3>
                <span className="text-xs bg-[#5D4037] text-white px-2 py-1 rounded">
                  {product.category}
                </span>
              </div>

              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>

              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-[#5D4037]">
                  Rp {product.price.toLocaleString('id-ID')}
                </span>
                <span className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {product.stock > 0 ? `Stock: ${product.stock}` : 'Out of Stock'}
                </span>
              </div>

              {product.model_url && (
                <button
                  onClick={() => onViewInAR(product)}
                  className="w-full mt-4 bg-[#5D4037] text-white py-2 rounded-lg hover:bg-[#4E342E] transition flex items-center justify-center gap-2"
                >
                  <Box size={18} />
                  View in Room (AR)
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
