import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  X, 
  ChevronRight, 
  Phone, 
  MapPin, 
  Instagram, 
  Facebook, 
  ShoppingCart,
  Search,
  Star,
  ArrowRight
} from 'lucide-react';

const App = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const categories = [
    { name: 'Ruang Tamu', icon: '🛋️', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=600' },
    { name: 'Kamar Tidur', icon: '🛏️', image: 'https://images.unsplash.com/photo-1505691938895-1758d7eaa511?auto=format&fit=crop&q=80&w=600' },
    { name: 'Ruang Makan', icon: '🪑', image: 'https://images.unsplash.com/photo-1617806118233-18e16208a504?auto=format&fit=crop&q=80&w=600' },
    { name: 'Kantor', icon: '💼', image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=600' },
  ];

  const featuredProducts = [
    {
      id: 1,
      name: 'Sofa Minimalis Arka',
      price: 'Rp 4.500.000',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 2,
      name: 'Meja Makan Jati Solid',
      price: 'Rp 7.200.000',
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1577145900570-7705820065b0?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 3,
      name: 'Tempat Tidur Modern Luxe',
      price: 'Rp 8.900.000',
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 4,
      name: 'Lemari Pakaian Kayu Oak',
      price: 'Rp 5.750.000',
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=600'
    }
  ];

  return (
    <div className="min-h-screen bg-neutral-50 font-sans text-neutral-900">
      {/* Navbar */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <span className={`text-2xl font-bold tracking-tighter ${scrolled ? 'text-amber-800' : 'text-white'}`}>
                NIZAR <span className="font-light italic text-amber-500">MEBEL</span>
              </span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {['Home', 'Produk', 'Kategori', 'Tentang', 'Kontak'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase()}`} 
                  className={`text-sm font-medium transition-colors hover:text-amber-500 ${scrolled ? 'text-neutral-600' : 'text-white'}`}
                >
                  {item}
                </a>
              ))}
              <div className={`flex items-center space-x-4 ${scrolled ? 'text-neutral-600' : 'text-white'}`}>
                <Search size={20} className="cursor-pointer hover:text-amber-500" />
                <ShoppingCart size={20} className="cursor-pointer hover:text-amber-500" />
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={scrolled ? 'text-neutral-900' : 'text-white'}>
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white absolute top-full left-0 w-full shadow-xl animate-in slide-in-from-top">
            <div className="px-4 pt-2 pb-6 space-y-1">
              {['Home', 'Produk', 'Kategori', 'Tentang', 'Kontak'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase()}`} 
                  className="block px-3 py-4 text-base font-medium text-neutral-600 border-b border-neutral-100 hover:bg-neutral-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=2000" 
            alt="Interior Mewah" 
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="max-w-2xl text-white">
            <h2 className="text-amber-400 font-medium tracking-widest uppercase mb-4 animate-in fade-in slide-in-from-bottom duration-700">Premium Furniture</h2>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 animate-in fade-in slide-in-from-bottom duration-1000">
              Ciptakan Kenyamanan di Rumah Anda
            </h1>
            <p className="text-lg md:text-xl text-neutral-200 mb-10 leading-relaxed max-w-lg">
              Koleksi furniture kayu jati dan modern dengan kualitas ekspor untuk setiap sudut ruangan Anda.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-full font-semibold transition-all flex items-center justify-center gap-2 group">
                Lihat Katalog <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="border-2 border-white/50 hover:border-white text-white px-8 py-4 rounded-full font-semibold transition-all backdrop-blur-sm">
                Hubungi Kami
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <div className="bg-white py-12 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-amber-800">15+</p>
              <p className="text-neutral-500 text-sm">Tahun Pengalaman</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-amber-800">1200+</p>
              <p className="text-neutral-500 text-sm">Proyek Selesai</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-amber-800">50+</p>
              <p className="text-neutral-500 text-sm">Pengrajin Ahli</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-amber-800">100%</p>
              <p className="text-neutral-500 text-sm">Kepuasan Pelanggan</p>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <section className="py-24 bg-white" id="kategori">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold text-neutral-900 mb-2">Kategori Pilihan</h2>
              <div className="h-1 w-20 bg-amber-600"></div>
            </div>
            <button className="text-amber-700 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              Semua Kategori <ChevronRight size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, idx) => (
              <div key={idx} className="group relative h-80 rounded-2xl overflow-hidden cursor-pointer">
                <img 
                  src={cat.image} 
                  alt={cat.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className="absolute bottom-6 left-6 text-white">
                  <div className="text-4xl mb-2">{cat.icon}</div>
                  <h3 className="text-xl font-bold">{cat.name}</h3>
                  <p className="text-sm text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity">Mulai Jelajahi</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-neutral-50" id="produk">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-neutral-900 mb-4">Produk Unggulan Kami</h2>
            <p className="text-neutral-500 max-w-2xl mx-auto">Desain eksklusif yang menggabungkan estetika tradisional dengan fungsionalitas modern untuk hunian impian Anda.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow group">
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-md text-amber-600 cursor-pointer hover:bg-amber-600 hover:text-white transition-colors">
                    <ShoppingCart size={18} />
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-1 text-amber-500 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill={i < Math.floor(product.rating) ? "currentColor" : "none"} />
                    ))}
                    <span className="text-xs text-neutral-400 ml-1">({product.rating})</span>
                  </div>
                  <h3 className="font-bold text-lg text-neutral-900 mb-1 group-hover:text-amber-700 transition-colors">{product.name}</h3>
                  <p className="text-amber-600 font-bold text-xl">{product.price}</p>
                  <button className="w-full mt-6 py-2 rounded-lg border border-neutral-200 text-neutral-600 font-medium hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-all">
                    Lihat Detail
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-white overflow-hidden" id="tentang">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 relative">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-100 rounded-full z-0"></div>
              <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-neutral-100 rounded-full z-0"></div>
              <img 
                src="https://images.unsplash.com/photo-1540638349517-3abd5afc5847?auto=format&fit=crop&q=80&w=800" 
                alt="Workshop Nizar Mebel" 
                className="relative z-10 rounded-3xl shadow-2xl"
              />
            </div>
            <div className="lg:w-1/2">
              <h4 className="text-amber-600 font-bold uppercase tracking-widest mb-4">Tentang Kami</h4>
              <h2 className="text-4xl font-bold text-neutral-900 mb-6 leading-tight">Tradisi Keahlian Kayu Sejak Tahun 2008</h2>
              <p className="text-neutral-600 mb-6 leading-relaxed">
                Nizar Mebel berawal dari bengkel kecil pengrajin kayu di Jepara. Kami berkomitmen untuk mempertahankan keaslian desain kayu jati Indonesia sambil mengadopsi tren interior global.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  'Material kayu pilihan bersertifikat (Legal Wood)',
                  'Finishing halus dan tahan lama',
                  'Desain custom sesuai keinginan pelanggan',
                  'Garansi kerusakan hingga 2 tahun'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-neutral-700 font-medium">
                    <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                      <ChevronRight size={14} />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <button className="bg-neutral-900 text-white px-8 py-4 rounded-xl font-semibold hover:bg-neutral-800 transition-colors shadow-lg shadow-neutral-200">
                Pelajari Selengkapnya
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-amber-900 text-white" id="kontak">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-4xl font-bold mb-6">Konsultasikan Ruangan Anda</h2>
              <p className="text-amber-200/80 mb-10 text-lg">Punya ide khusus untuk furniture Anda? Tim ahli kami siap membantu mewujudkan furniture impian Anda.</p>
              
              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="bg-amber-800 p-4 rounded-2xl">
                    <MapPin className="text-amber-400" />
                  </div>
                  <div>
                    <h5 className="font-bold text-xl mb-1">Lokasi Workshop</h5>
                    <p className="text-amber-100/70">Jl. Raya Mebel No. 123, Jepara, Jawa Tengah, Indonesia</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-amber-800 p-4 rounded-2xl">
                    <Phone className="text-amber-400" />
                  </div>
                  <div>
                    <h5 className="font-bold text-xl mb-1">Hubungi Kami</h5>
                    <p className="text-amber-100/70">+62 812-3456-7890 (WhatsApp Available)</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-2xl text-neutral-900">
              <form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Nama Lengkap</label>
                    <input type="text" className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Email</label>
                    <input type="email" className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all" placeholder="john@example.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Subjek</label>
                  <select className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all appearance-none">
                    <option>Konsultasi Desain</option>
                    <option>Pemesanan Custom</option>
                    <option>Pertanyaan Stok</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Pesan Anda</label>
                  <textarea rows="4" className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all" placeholder="Ceritakan kebutuhan furniture Anda..."></textarea>
                </div>
                <button className="w-full bg-amber-600 hover:bg-amber-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-amber-200 transition-all transform active:scale-95">
                  Kirim Pesan Sekarang
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1">
              <span className="text-2xl font-bold tracking-tighter block mb-6">
                NIZAR <span className="font-light italic text-amber-500">MEBEL</span>
              </span>
              <p className="text-neutral-500 text-sm leading-relaxed mb-6">
                Penyedia furniture berkualitas tinggi dengan desain abadi untuk mempercantik hunian Anda di seluruh Indonesia.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center hover:bg-amber-600 transition-colors">
                  <Instagram size={20} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center hover:bg-amber-600 transition-colors">
                  <Facebook size={20} />
                </a>
              </div>
            </div>
            
            <div>
              <h6 className="font-bold text-lg mb-6">Navigasi</h6>
              <ul className="space-y-4 text-neutral-500 text-sm">
                <li><a href="#" className="hover:text-amber-500 transition-colors">Home</a></li>
                <li><a href="#" className="hover:text-amber-500 transition-colors">Produk Kami</a></li>
                <li><a href="#" className="hover:text-amber-500 transition-colors">Koleksi Terbaru</a></li>
                <li><a href="#" className="hover:text-amber-500 transition-colors">Promo Spesial</a></li>
              </ul>
            </div>

            <div>
              <h6 className="font-bold text-lg mb-6">Layanan</h6>
              <ul className="space-y-4 text-neutral-500 text-sm">
                <li><a href="#" className="hover:text-amber-500 transition-colors">Custom Furniture</a></li>
                <li><a href="#" className="hover:text-amber-500 transition-colors">Interior Design</a></li>
                <li><a href="#" className="hover:text-amber-500 transition-colors">Pengiriman Seluruh RI</a></li>
                <li><a href="#" className="hover:text-amber-500 transition-colors">After Sales Service</a></li>
              </ul>
            </div>

            <div>
              <h6 className="font-bold text-lg mb-6">Newsletter</h6>
              <p className="text-neutral-500 text-sm mb-4">Dapatkan info promo dan koleksi terbaru langsung di email Anda.</p>
              <div className="flex">
                <input type="email" placeholder="Email Anda" className="bg-neutral-800 border-none px-4 py-2 rounded-l-lg focus:ring-1 focus:ring-amber-500 outline-none w-full" />
                <button className="bg-amber-600 px-4 py-2 rounded-r-lg hover:bg-amber-700 transition-colors">Join</button>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-neutral-800 text-center text-neutral-600 text-xs">
            <p>&copy; {new Date().getFullYear()} Nizar Mebel. All rights reserved. Crafted with excellence.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;