import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ShoppingCart, 
  User, 
  Settings, 
  Plus, 
  Trash2, 
  Image as ImageIcon, 
  CheckCircle, 
  X, 
  Facebook, 
  MessageCircle, 
  Menu,
  ChevronLeft,
  ChevronRight,
  Upload,
  LogOut,
  Package,
  FileText,
  Lock,
  ExternalLink,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utils ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  images: string[];
  category: string;
}

interface Banner {
  id: string;
  image: string;
  link?: string;
}

interface Settings {
  esewaQr: string;
  messengerLink: string;
  facebookLink: string;
  privacyPolicy: string;
  termsAndConditions: string;
}

interface Order {
  id: string;
  productId: string;
  productTitle: string;
  customerGmail: string;
  customerName: string;
  paymentScreenshot: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

// --- Components ---

const Button = ({ className, variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }) => {
  const variants = {
    primary: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    secondary: 'bg-zinc-800 hover:bg-zinc-700 text-white',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    ghost: 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
  };
  return (
    <button 
      className={cn('px-4 py-2 rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none', variants[variant], className)}
      {...props}
    />
  );
};

const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    className={cn('w-full px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all', className)}
    {...props}
  />
);

const TextArea = ({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea 
    className={cn('w-full px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all min-h-[100px]', className)}
    {...props}
  />
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'home' | 'admin' | 'product' | 'cart' | 'privacy' | 'terms'>('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [settings, setSettings] = useState<Settings>({
    esewaQr: '',
    messengerLink: '',
    facebookLink: '',
    privacyPolicy: '',
    termsAndConditions: '',
  });
  const [cart, setCart] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDb();
  }, []);

  const fetchDb = async () => {
    try {
      const res = await fetch('/api/db');
      const data = await res.json();
      setProducts(data.products);
      setBanners(data.banners);
      setSettings(data.settings);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch DB', err);
    }
  };

  const handleAdminLogin = async (password: string) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (res.ok && data.token) {
        setIsAdmin(true);
        setAdminToken(data.token);
      } else {
        alert(data.message || 'Invalid Password');
      }
    } catch (err) {
      alert('Login failed');
    }
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout failed', err);
    } finally {
      setIsAdmin(false);
      setAdminToken('');
      setView('home');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
  </div>;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">FF</div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">ID STORE</span>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setView('privacy')}>Privacy</Button>
            <Button variant="ghost" onClick={() => setView('terms')}>Terms</Button>
            <Button variant="ghost" onClick={() => setView('admin')}>
              {isAdmin ? <Settings className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </Button>
            {cart && (
              <Button variant="primary" className="relative" onClick={() => setView('cart')}>
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">1</span>
              </Button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {view === 'home' && (
          <div className="space-y-12">
            {/* Banner Slider */}
            {banners.length > 0 && (
              <div className="relative h-[300px] sm:h-[450px] rounded-2xl overflow-hidden group">
                <BannerSlider banners={banners} />
              </div>
            )}

            {/* Products Grid */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold">Available IDs</h2>
                <div className="text-zinc-500 text-sm">{products.length} items found</div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onClick={() => {
                      setSelectedProduct(product);
                      setView('product');
                    }}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'product' && selectedProduct && (
          <ProductView 
            product={selectedProduct} 
            onBack={() => setView('home')} 
            onAddToCart={(p) => {
              setCart(p);
              setView('cart');
            }}
          />
        )}

        {view === 'cart' && cart && (
          <CartView 
            product={cart} 
            settings={settings} 
            onBack={() => setView('home')} 
            onSuccess={() => {
              setCart(null);
              setView('home');
            }}
          />
        )}

        {view === 'privacy' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800"
          >
            <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
            <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap">
              {settings.privacyPolicy}
            </div>
            <Button className="mt-8" onClick={() => setView('home')}>Back to Store</Button>
          </motion.div>
        )}

        {view === 'terms' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800"
          >
            <h1 className="text-3xl font-bold mb-6">Terms and Conditions</h1>
            <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap">
              {settings.termsAndConditions}
            </div>
            <Button className="mt-8" onClick={() => setView('home')}>Back to Store</Button>
          </motion.div>
        )}

        {view === 'admin' && (
          <AdminPanel 
            isAdmin={isAdmin} 
            onLogin={handleAdminLogin} 
            token={adminToken}
            onLogout={handleAdminLogout}
            db={{ products, banners, settings }}
            onUpdate={fetchDb}
          />
        )}
      </main>

      {/* Floating Actions */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-4 z-40">
        <a href={settings.facebookLink} target="_blank" rel="noreferrer" className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
          <Facebook className="w-6 h-6" />
        </a>
        <a href={settings.messengerLink} target="_blank" rel="noreferrer" className="w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>

      <footer className="bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="font-bold text-2xl mb-4">FF ID STORE</div>
          <p className="text-zinc-500 max-w-md mx-auto mb-8">The most trusted marketplace for premium Free Fire accounts. Secure, fast, and reliable.</p>
          <div className="flex justify-center gap-6 text-zinc-400">
            <a href={settings.facebookLink} className="hover:text-emerald-500 transition-colors">Facebook</a>
            <a href={settings.messengerLink} className="hover:text-emerald-500 transition-colors">Messenger</a>
            <button onClick={() => setView('privacy')} className="hover:text-emerald-500 transition-colors">Privacy Policy</button>
            <button onClick={() => setView('terms')} className="hover:text-emerald-500 transition-colors">Terms and Conditions</button>
          </div>
          <div className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-800 text-sm text-zinc-500">
            © 2026 Free Fire ID Store. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- Sub-components ---

function BannerSlider({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        <motion.img
          key={index}
          src={banners[index].image}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, i) => (
          <div key={i} className={cn('w-2 h-2 rounded-full transition-all', i === index ? 'bg-white w-6' : 'bg-white/50')} />
        ))}
      </div>
      <button onClick={() => setIndex((prev) => (prev - 1 + banners.length) % banners.length)} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronLeft />
      </button>
      <button onClick={() => setIndex((prev) => (prev + 1) % banners.length)} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight />
      </button>
    </div>
  );
}

function ProductCard({ product, onClick }: { product: Product, onClick: () => void, key?: React.Key }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-sm cursor-pointer group"
      onClick={onClick}
    >
      <div className="aspect-[4/3] overflow-hidden relative">
        <img src={product.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
        <div className="absolute top-3 right-3 bg-emerald-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
          Rs. {product.price}
        </div>
      </div>
      <div className="p-5">
        <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">{product.category}</div>
        <h3 className="font-bold text-lg mb-2 line-clamp-1">{product.title}</h3>
        <p className="text-zinc-500 text-sm line-clamp-2 mb-4">{product.description}</p>
        <Button className="w-full">View Details</Button>
      </div>
    </motion.div>
  );
}

function ProductView({ product, onBack, onAddToCart }: { product: Product, onBack: () => void, onAddToCart: (p: Product) => void }) {
  const [activeImg, setActiveImg] = useState(0);

  return (
    <div className="max-w-5xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="mb-6 flex items-center gap-2">
        <ChevronLeft className="w-4 h-4" /> Back to Store
      </Button>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800">
            <img src={product.images[activeImg]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button 
                key={i} 
                onClick={() => setActiveImg(i)}
                className={cn('w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0', i === activeImg ? 'border-emerald-500 scale-105' : 'border-transparent opacity-60')}
              >
                <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="mb-8">
            <div className="text-emerald-600 font-bold uppercase tracking-widest text-sm mb-2">{product.category}</div>
            <h1 className="text-4xl font-black mb-4">{product.title}</h1>
            <div className="text-3xl font-bold text-emerald-600 mb-6">Rs. {product.price}</div>
            <div className="p-6 bg-zinc-100 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <h3 className="font-bold mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> Description</h3>
              <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">{product.description}</p>
            </div>
          </div>

          <div className="mt-auto space-y-4">
            <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-emerald-700 dark:text-emerald-400 text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>Verified Account • Instant Delivery after Payment</span>
            </div>
            <Button className="w-full py-4 text-lg" onClick={() => onAddToCart(product)}>
              Add to Cart & Buy Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartView({ product, settings, onBack, onSuccess }: { product: Product, settings: Settings, onBack: () => void, onSuccess: () => void }) {
  const [formData, setFormData] = useState({ name: '', gmail: '', screenshot: '' });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      setFormData(prev => ({ ...prev, screenshot: data.url }));
    } catch (err) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.screenshot) return alert('Please upload payment screenshot');
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productTitle: product.title,
          customerName: formData.name,
          customerGmail: formData.gmail,
          paymentScreenshot: formData.screenshot,
          price: product.price
        })
      });
      if (res.ok) {
        alert('Order placed successfully! We will contact you on your Gmail.');
        onSuccess();
      }
    } catch (err) {
      alert('Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <ShoppingCart className="w-8 h-8" /> Checkout
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <h3 className="font-bold mb-4">1. Payment Details</h3>
            <p className="text-sm text-zinc-500 mb-6">Scan the QR code below using eSewa to pay <span className="font-bold text-zinc-900 dark:text-white">Rs. {product.price}</span></p>
            <div className="aspect-square bg-zinc-100 dark:bg-zinc-800 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
              {settings.esewaQr ? (
                <img src={settings.esewaQr} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              ) : (
                <div className="text-zinc-400 text-center p-8">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p>QR Code not available. Contact admin.</p>
                </div>
              )}
            </div>
            <div className="mt-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl text-xs text-zinc-500">
              <p className="font-bold text-zinc-700 dark:text-zinc-300 mb-1">Payment Instructions:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Scan QR and pay the exact amount.</li>
                <li>Take a screenshot of the success page.</li>
                <li>Upload the screenshot in the form.</li>
              </ul>
            </div>
          </div>
        </div>

        <div>
          <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <h3 className="font-bold text-xl mb-2">2. Your Information</h3>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input 
                required 
                placeholder="John Doe" 
                value={formData.name} 
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} 
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Gmail Address</label>
              <Input 
                required 
                type="email" 
                placeholder="example@gmail.com" 
                value={formData.gmail} 
                onChange={e => setFormData(p => ({ ...p, gmail: e.target.value }))} 
              />
              <p className="text-[10px] text-zinc-500">We will send ID details to this Gmail.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Screenshot</label>
              <div className="relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                  onChange={handleFileChange}
                />
                <div className={cn(
                  'w-full h-32 border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-all',
                  formData.screenshot ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10' : 'border-zinc-200 dark:border-zinc-800 hover:border-emerald-500'
                )}>
                  {uploading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-emerald-500 border-t-transparent" />
                  ) : formData.screenshot ? (
                    <>
                      <CheckCircle className="w-8 h-8 text-emerald-500 mb-2" />
                      <span className="text-xs text-emerald-600 font-medium">Screenshot Uploaded</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-zinc-400 mb-2" />
                      <span className="text-xs text-zinc-500">Click to upload screenshot</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button 
                type="submit" 
                className="w-full py-4 text-lg" 
                disabled={submitting || uploading}
              >
                {submitting ? 'Processing...' : `Confirm Order (Rs. ${product.price})`}
              </Button>
              <Button type="button" variant="ghost" className="w-full mt-2" onClick={onBack}>Cancel</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// --- Admin Panel ---

function AdminPanel({ isAdmin, onLogin, token, onLogout, db, onUpdate }: any) {
  const [tab, setTab] = useState<'products' | 'banners' | 'settings' | 'orders'>('orders');
  const [passInput, setPassInput] = useState('');

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
          <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">Admin Login</h1>
          <p className="text-zinc-500 text-center mb-8 text-sm">Enter password to manage your store</p>
          <form onSubmit={(e) => { e.preventDefault(); onLogin(passInput); }}>
            <Input 
              type="password" 
              placeholder="Admin Password" 
              className="mb-4" 
              value={passInput}
              onChange={e => setPassInput(e.target.value)}
            />
            <Button className="w-full py-3">Login to Dashboard</Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-zinc-500">Manage your Free Fire ID Store</p>
        </div>
        <Button variant="secondary" onClick={onLogout} className="flex items-center gap-2">
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>

      <div className="flex gap-2 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl w-fit">
        {[
          { id: 'orders', icon: ShoppingCart, label: 'Orders' },
          { id: 'products', icon: Package, label: 'Products' },
          { id: 'banners', icon: ImageIcon, label: 'Banners' },
          { id: 'settings', icon: Settings, label: 'Settings' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              tab === t.id ? 'bg-white dark:bg-zinc-700 shadow-sm text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
            )}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8 min-h-[500px]">
        {tab === 'orders' && <AdminOrders token={token} />}
        {tab === 'products' && <AdminProducts token={token} products={db.products} onUpdate={onUpdate} />}
        {tab === 'banners' && <AdminBanners token={token} banners={db.banners} onUpdate={onUpdate} />}
        {tab === 'settings' && <AdminSettings token={token} settings={db.settings} onUpdate={onUpdate} />}
      </div>
    </div>
  );
}

function AdminOrders({ token }: any) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    const res = await fetch('/api/admin/orders', {
      headers: { 'Authorization': token }
    });
    const data = await res.json();
    setOrders(data.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId: string, status: string) => {
    await fetch('/api/admin/orders/status', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify({ orderId, status })
    });
    fetchOrders();
  };

  if (loading) return <div>Loading orders...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold mb-4">Customer Orders</h2>
      {orders.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">No orders yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b dark:border-zinc-800 text-sm text-zinc-500">
                <th className="pb-4 font-medium">Date</th>
                <th className="pb-4 font-medium">Product</th>
                <th className="pb-4 font-medium">Customer</th>
                <th className="pb-4 font-medium">Payment</th>
                <th className="pb-4 font-medium">Status</th>
                <th className="pb-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-zinc-800">
              {orders.map(order => (
                <tr key={order.id} className="text-sm">
                  <td className="py-4 whitespace-nowrap">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="py-4">
                    <div className="font-bold">{order.productTitle}</div>
                    <div className="text-[10px] text-zinc-500">ID: {order.productId}</div>
                  </td>
                  <td className="py-4">
                    <div className="font-medium">{order.customerName}</div>
                    <div className="text-xs text-emerald-600">{order.customerGmail}</div>
                  </td>
                  <td className="py-4">
                    <a href={order.paymentScreenshot} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-emerald-600 hover:underline">
                      <ImageIcon className="w-4 h-4" /> View Screenshot
                    </a>
                  </td>
                  <td className="py-4">
                    <span className={cn(
                      'px-2 py-1 rounded-full text-[10px] font-bold uppercase',
                      order.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                      order.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    )}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex gap-2">
                      <Button variant="ghost" className="p-1 h-auto text-emerald-600" onClick={() => updateStatus(order.id, 'confirmed')} title="Confirm">
                        <CheckCircle className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" className="p-1 h-auto text-rose-600" onClick={() => updateStatus(order.id, 'cancelled')} title="Cancel">
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminProducts({ token, products, onUpdate }: any) {
  const [editing, setEditing] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const saveProducts = async (newProducts: any[]) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ products: newProducts })
      });
      if (res.ok) {
        onUpdate();
        setEditing(null);
        setDeletingId(null);
      } else {
        alert('Failed to save products');
      }
    } catch (err) {
      alert('Error saving products');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditing({ id: Date.now().toString(), title: '', price: 0, description: '', images: [], category: 'Account' });
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
  };

  const confirmDelete = () => {
    if (deletingId) {
      saveProducts(products.filter((p: any) => p.id !== deletingId));
    }
  };

  const handleUploadImages = async (files: FileList) => {
    const urls = [];
    for (let i = 0; i < files.length; i++) {
      const formData = new FormData();
      formData.append('file', files[i]);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      urls.push(data.url);
    }
    setEditing((prev: any) => ({ ...prev, images: [...prev.images, ...urls] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Manage Products</h2>
        <Button onClick={handleAdd} className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add New ID</Button>
      </div>

      {deletingId && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center border border-zinc-200 dark:border-zinc-800"
          >
            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">Are you sure?</h3>
            <p className="text-zinc-500 mb-6">This action cannot be undone. This ID will be permanently removed.</p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setDeletingId(null)}>Cancel</Button>
              <Button variant="danger" className="flex-1" onClick={confirmDelete} disabled={loading}>
                {loading ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <div className="p-6 border-b dark:border-zinc-800 flex items-center justify-between">
              <h3 className="font-bold text-xl">{editing.title ? 'Edit Product' : 'New Product'}</h3>
              <Button variant="ghost" onClick={() => setEditing(null)}><X /></Button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input value={editing.title} onChange={e => setEditing((p: any) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Price (Rs.)</label>
                  <Input type="number" value={editing.price} onChange={e => setEditing((p: any) => ({ ...p, price: Number(e.target.value) }))} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Input value={editing.category} onChange={e => setEditing((p: any) => ({ ...p, category: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <TextArea value={editing.description} onChange={e => setEditing((p: any) => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Images (Multi-upload)</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {editing.images.map((img: string, i: number) => (
                    <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border dark:border-zinc-800">
                      <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <button 
                        onClick={() => setEditing((p: any) => ({ ...p, images: p.images.filter((_: any, idx: number) => idx !== i) }))}
                        className="absolute top-1 right-1 bg-rose-500 text-white p-0.5 rounded-full"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="relative">
                  <input type="file" multiple accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => e.target.files && handleUploadImages(e.target.files)} />
                  <div className="w-full py-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-zinc-400 hover:border-emerald-500 hover:text-emerald-500 transition-all">
                    <Upload className="w-8 h-8 mb-2" />
                    <span className="text-xs">Click to upload images</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={() => {
                const newProducts = products.some((p: any) => p.id === editing.id)
                  ? products.map((p: any) => p.id === editing.id ? editing : p)
                  : [...products, editing];
                saveProducts(newProducts);
              }}>Save Product</Button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p: any) => (
          <div key={p.id} className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border dark:border-zinc-800 flex gap-4">
            <img src={p.images[0]} className="w-20 h-20 rounded-lg object-cover" referrerPolicy="no-referrer" />
            <div className="flex-1 min-w-0">
              <div className="font-bold truncate">{p.title}</div>
              <div className="text-emerald-600 text-sm font-bold">Rs. {p.price}</div>
              <div className="flex gap-2 mt-2">
                <Button variant="ghost" className="p-1 h-auto" onClick={() => setEditing(p)}><Settings className="w-4 h-4" /></Button>
                <Button variant="ghost" className="p-1 h-auto text-rose-600" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminBanners({ token, banners, onUpdate }: any) {
  const handleAdd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
    const data = await res.json();
    
    const newBanners = [...banners, { id: Date.now().toString(), image: data.url }];
    await fetch('/api/admin/banners', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify({ banners: newBanners })
    });
    onUpdate();
  };

  const handleDelete = async (id: string) => {
    const newBanners = banners.filter((b: any) => b.id !== id);
    await fetch('/api/admin/banners', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify({ banners: newBanners })
    });
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Slidable Banners</h2>
        <div className="relative">
          <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleAdd} />
          <Button className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add Banner</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {banners.map((b: any) => (
          <div key={b.id} className="relative aspect-video rounded-2xl overflow-hidden border dark:border-zinc-800 group">
            <img src={b.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button variant="danger" onClick={() => handleDelete(b.id)}><Trash2 /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminSettings({ token, settings, onUpdate }: any) {
  const [form, setForm] = useState({ ...settings, newPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    const payload: any = { 
      settings: {
        esewaQr: form.esewaQr,
        messengerLink: form.messengerLink,
        facebookLink: form.facebookLink,
        privacyPolicy: form.privacyPolicy,
        termsAndConditions: form.termsAndConditions,
      }
    };
    if (form.newPassword) payload.settings.adminPassword = form.newPassword;

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onUpdate();
        setForm(p => ({ ...p, newPassword: '' }));
        alert('Settings updated!');
      } else {
        alert('Failed to update settings');
      }
    } catch (err) {
      alert('Error updating settings');
    } finally {
      setLoading(false);
    }
  };

  const handleQrUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
    const data = await res.json();
    setForm(p => ({ ...p, esewaQr: data.url }));
  };

  return (
    <div className="max-w-2xl space-y-8">
      <h2 className="text-xl font-bold">General Settings</h2>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">eSewa QR Code</label>
          <div className="flex items-start gap-4">
            <div className="w-32 h-32 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex items-center justify-center">
              {form.esewaQr ? <img src={form.esewaQr} className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <ImageIcon className="opacity-20" />}
            </div>
            <div className="relative">
              <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => e.target.files && handleQrUpload(e.target.files[0])} />
              <Button variant="secondary">Change QR Image</Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Messenger Link</label>
            <Input value={form.messengerLink} onChange={e => setForm(p => ({ ...p, messengerLink: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Facebook Link</label>
            <Input value={form.facebookLink} onChange={e => setForm(p => ({ ...p, facebookLink: e.target.value }))} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Privacy Policy</label>
          <TextArea value={form.privacyPolicy} onChange={e => setForm(p => ({ ...p, privacyPolicy: e.target.value }))} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Terms and Conditions</label>
          <TextArea value={form.termsAndConditions} onChange={e => setForm(p => ({ ...p, termsAndConditions: e.target.value }))} />
        </div>

        <div className="pt-8 border-t dark:border-zinc-800">
          <h3 className="font-bold mb-4 flex items-center gap-2 text-rose-600"><Lock className="w-4 h-4" /> Security</h3>
          <div className="space-y-2">
            <label className="text-sm font-medium">Change Admin Password</label>
            <Input type="password" placeholder="Leave blank to keep current" value={form.newPassword} onChange={e => setForm(p => ({ ...p, newPassword: e.target.value }))} />
          </div>
        </div>

        <Button className="w-full py-4" onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save All Settings'}</Button>
      </div>
    </div>
  );
}
