import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Facebook, MessageCircle, X, Upload, CheckCircle } from 'lucide-react';
import { DbData, Product, Banner } from '../types';

export default function Storefront() {
  const [db, setDb] = useState<DbData | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    paymentScreenshot: ''
  });
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/db')
      .then(res => res.json())
      .then(data => setDb(data));
  }, []);

  useEffect(() => {
    if (db?.banners.length) {
      const interval = setInterval(() => {
        setCurrentBannerIndex(prev => (prev + 1) % db.banners.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [db?.banners]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      setOrderForm(prev => ({ ...prev, paymentScreenshot: data.url }));
    } catch (err) {
      console.error('Upload failed', err);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !orderForm.paymentScreenshot) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...orderForm,
          productId: selectedProduct.id,
          productTitle: selectedProduct.title
        })
      });
      if (res.ok) {
        setOrderSuccess(true);
        setTimeout(() => {
          setIsOrderModalOpen(false);
          setOrderSuccess(false);
          setOrderForm({ customerName: '', customerEmail: '', customerPhone: '', paymentScreenshot: '' });
        }, 3000);
      }
    } catch (err) {
      console.error('Order failed', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!db) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
            FF ID STORE
          </h1>
          <div className="flex gap-4">
            <a href={db.settings.facebookLink} target="_blank" rel="noreferrer" className="hover:text-orange-500 transition-colors">
              <Facebook size={24} />
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Banner Slider */}
      <div className="relative h-[300px] md:h-[500px] overflow-hidden bg-zinc-900">
        <AnimatePresence mode="wait">
          {db.banners.length > 0 ? (
            <motion.img
              key={currentBannerIndex}
              src={db.banners[currentBannerIndex].url}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-zinc-500">No banners uploaded</div>
          )}
        </AnimatePresence>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {db.banners.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${i === currentBannerIndex ? 'bg-orange-500' : 'bg-zinc-600'}`}
            />
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8 italic border-l-4 border-orange-500 pl-4">AVAILABLE IDs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {db.products.map(product => (
            <motion.div
              key={product.id}
              whileHover={{ y: -5 }}
              className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-xl"
            >
              <div className="aspect-video relative overflow-hidden">
                <img
                  src={product.images[0] || 'https://picsum.photos/seed/ff/400/225'}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 right-2 bg-orange-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                  Rs. {product.price}
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">{product.title}</h3>
                <p className="text-zinc-400 text-sm line-clamp-2 mb-4">{product.description}</p>
                <button
                  onClick={() => {
                    setSelectedProduct(product);
                    setIsOrderModalOpen(true);
                  }}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={20} /> BUY NOW
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Privacy Policy Section */}
      <section className="bg-zinc-900/50 py-16 border-t border-zinc-800">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6 text-center">Privacy & Policy</h2>
          <div className="text-zinc-400 whitespace-pre-wrap leading-relaxed">
            {db.settings.privacyPolicy}
          </div>
        </div>
      </section>

      {/* Floating Icons */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-4 z-50">
        <motion.a
          whileHover={{ scale: 1.1 }}
          href={db.settings.messengerLink}
          target="_blank"
          rel="noreferrer"
          className="bg-blue-600 p-4 rounded-full shadow-2xl text-white"
        >
          <MessageCircle size={28} />
        </motion.a>
        <motion.a
          whileHover={{ scale: 1.1 }}
          href={db.settings.facebookLink}
          target="_blank"
          rel="noreferrer"
          className="bg-blue-800 p-4 rounded-full shadow-2xl text-white"
        >
          <Facebook size={28} />
        </motion.a>
      </div>

      {/* Order Modal */}
      <AnimatePresence>
        {isOrderModalOpen && selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOrderModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                <h3 className="text-xl font-bold">Order: {selectedProduct.title}</h3>
                <button onClick={() => setIsOrderModalOpen(false)} className="text-zinc-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              {orderSuccess ? (
                <div className="p-12 text-center">
                  <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
                  <h4 className="text-2xl font-bold mb-2">Order Placed!</h4>
                  <p className="text-zinc-400">We will confirm your order soon via Gmail.</p>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Full Name</label>
                    <input
                      required
                      type="text"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500"
                      value={orderForm.customerName}
                      onChange={e => setOrderForm(prev => ({ ...prev, customerName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Gmail Address</label>
                    <input
                      required
                      type="email"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500"
                      value={orderForm.customerEmail}
                      onChange={e => setOrderForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Phone Number</label>
                    <input
                      required
                      type="tel"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500"
                      value={orderForm.customerPhone}
                      onChange={e => setOrderForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                    />
                  </div>

                  <div className="bg-zinc-800/50 p-4 rounded-2xl border border-zinc-700">
                    <p className="text-sm font-bold mb-2 text-orange-500">PAYMENT VIA ESEWA</p>
                    {db.settings.esewaQr ? (
                      <img src={db.settings.esewaQr} className="w-48 h-48 mx-auto mb-4 rounded-lg" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-48 h-48 mx-auto mb-4 bg-zinc-700 flex items-center justify-center rounded-lg">QR Not Available</div>
                    )}
                    <p className="text-xs text-zinc-400 text-center mb-4">Scan the QR code above and pay Rs. {selectedProduct.price}</p>
                    
                    <label className="block w-full cursor-pointer bg-zinc-700 hover:bg-zinc-600 text-white text-center py-3 rounded-xl transition-colors">
                      <div className="flex items-center justify-center gap-2">
                        <Upload size={20} /> {orderForm.paymentScreenshot ? 'Screenshot Uploaded' : 'Upload Payment Screenshot'}
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </label>
                  </div>

                  <button
                    disabled={isSubmitting || !orderForm.paymentScreenshot}
                    className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-colors"
                  >
                    {isSubmitting ? 'Processing...' : 'CONFIRM ORDER'}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
