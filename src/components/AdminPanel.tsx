import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, Settings, Image as ImageIcon, Package, ShoppingBag, LogOut, Plus, Trash2, Check, X, Upload } from 'lucide-react';
import { DbData, Product, Banner, Order, Settings as SettingsType } from '../types';

export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'settings' | 'banners' | 'products' | 'orders'>('dashboard');
  const [db, setDb] = useState<DbData | null>(null);
  const [error, setError] = useState('');

  const fetchDb = async () => {
    const res = await fetch('/api/db');
    const data = await res.json();
    setDb(data);
  };

  useEffect(() => {
    fetchDb();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    const data = await res.json();
    if (data.success) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  const handleSaveSettings = async (newSettings: Partial<SettingsType>) => {
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: newSettings, password })
    });
    fetchDb();
  };

  const handleFileUpload = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    return data.url;
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800 w-full max-w-md shadow-2xl"
        >
          <h1 className="text-2xl font-bold mb-6 text-center text-orange-500">ADMIN LOGIN</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="Enter Admin Password"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500 text-white"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl transition-colors">
              LOGIN
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col gap-2">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-orange-500">ADMIN PANEL</h2>
        </div>
        <SidebarItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <SidebarItem icon={<ShoppingBag size={20} />} label="Orders" active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
        <SidebarItem icon={<Package size={20} />} label="Products" active={activeTab === 'products'} onClick={() => setActiveTab('products')} />
        <SidebarItem icon={<ImageIcon size={20} />} label="Banners" active={activeTab === 'banners'} onClick={() => setActiveTab('banners')} />
        <SidebarItem icon={<Settings size={20} />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        <div className="mt-auto pt-6 border-t border-zinc-800">
          <button onClick={() => setIsAuthenticated(false)} className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-red-500/10 text-red-500 transition-colors">
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto">
        {activeTab === 'dashboard' && <DashboardView db={db} />}
        {activeTab === 'orders' && <OrdersView db={db} password={password} refresh={fetchDb} />}
        {activeTab === 'products' && <ProductsView db={db} password={password} refresh={fetchDb} onUpload={handleFileUpload} />}
        {activeTab === 'banners' && <BannersView db={db} password={password} refresh={fetchDb} onUpload={handleFileUpload} />}
        {activeTab === 'settings' && <SettingsView db={db} password={password} refresh={fetchDb} onUpload={handleFileUpload} />}
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${active ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
    >
      {icon} {label}
    </button>
  );
}

function DashboardView({ db }: { db: DbData | null }) {
  if (!db) return null;
  const stats = [
    { label: 'Total Orders', value: db.orders.length, color: 'text-blue-500' },
    { label: 'Pending Orders', value: db.orders.filter(o => o.status === 'pending').length, color: 'text-orange-500' },
    { label: 'Confirmed Orders', value: db.orders.filter(o => o.status === 'confirmed').length, color: 'text-green-500' },
    { label: 'Products', value: db.products.length, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">Dashboard Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(stat => (
          <div key={stat.label} className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800">
            <p className="text-zinc-400 text-sm mb-1">{stat.label}</p>
            <p className={`text-4xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrdersView({ db, password, refresh }: { db: DbData | null, password: string, refresh: () => void }) {
  const updateStatus = async (orderId: string, status: string) => {
    await fetch('/api/admin/orders/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status, password })
    });
    refresh();
  };

  if (!db) return null;

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">Manage Orders</h2>
      <div className="space-y-4">
        {db.orders.slice().reverse().map(order => (
          <div key={order.id} className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 flex flex-col lg:flex-row gap-6">
            <div className="w-full lg:w-48 h-48 flex-shrink-0 bg-zinc-800 rounded-2xl overflow-hidden">
              <img src={order.paymentScreenshot} className="w-full h-full object-cover cursor-pointer" onClick={() => window.open(order.paymentScreenshot)} referrerPolicy="no-referrer" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold">{order.productTitle}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'pending' ? 'bg-orange-500/20 text-orange-500' : order.status === 'confirmed' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                  {order.status}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-400">
                <p><span className="text-zinc-500">Customer:</span> {order.customerName}</p>
                <p><span className="text-zinc-500">Gmail:</span> {order.customerEmail}</p>
                <p><span className="text-zinc-500">Phone:</span> {order.customerPhone}</p>
                <p><span className="text-zinc-500">Date:</span> {new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="pt-4 flex gap-3">
                {order.status === 'pending' && (
                  <>
                    <button onClick={() => updateStatus(order.id, 'confirmed')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                      <Check size={16} /> CONFIRM
                    </button>
                    <button onClick={() => updateStatus(order.id, 'rejected')} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                      <X size={16} /> REJECT
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductsView({ db, password, refresh, onUpload }: { db: DbData | null, password: string, refresh: () => void, onUpload: (file: File) => Promise<string> }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({ title: '', price: 0, description: '', images: [] });

  const handleAdd = async () => {
    if (!db) return;
    const products = [...db.products, { ...newProduct, id: Date.now().toString() }];
    await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products, password })
    });
    setIsAdding(false);
    setNewProduct({ title: '', price: 0, description: '', images: [] });
    refresh();
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    const products = db.products.filter(p => p.id !== id);
    await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products, password })
    });
    refresh();
  };

  if (!db) return null;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Manage Products</h2>
        <button onClick={() => setIsAdding(true)} className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
          <Plus size={20} /> ADD PRODUCT
        </button>
      </div>

      {isAdding && (
        <div className="bg-zinc-900 p-8 rounded-3xl border border-orange-500/50 space-y-4">
          <h3 className="text-xl font-bold">New Product Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Product Title" className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white" value={newProduct.title} onChange={e => setNewProduct({ ...newProduct, title: e.target.value })} />
            <input type="number" placeholder="Price (Rs.)" className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: Number(e.target.value) })} />
          </div>
          <textarea placeholder="Description" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white h-32" value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} />
          
          <div className="space-y-2">
            <p className="text-sm text-zinc-400">Product Images (Multi-upload)</p>
            <div className="flex flex-wrap gap-4">
              {newProduct.images?.map((img, i) => (
                <div key={i} className="relative w-24 h-24 bg-zinc-800 rounded-xl overflow-hidden">
                  <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <button onClick={() => setNewProduct({ ...newProduct, images: newProduct.images?.filter((_, idx) => idx !== i) })} className="absolute top-1 right-1 bg-red-500 p-1 rounded-full"><X size={12} /></button>
                </div>
              ))}
              <label className="w-24 h-24 border-2 border-dashed border-zinc-700 rounded-xl flex items-center justify-center cursor-pointer hover:border-orange-500 transition-colors">
                <Plus size={24} className="text-zinc-500" />
                <input type="file" className="hidden" multiple onChange={async e => {
                  const files = Array.from(e.target.files || []);
                  const urls = await Promise.all(files.map(f => onUpload(f as File)));
                  setNewProduct({ ...newProduct, images: [...(newProduct.images || []), ...urls] });
                }} />
              </label>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button onClick={handleAdd} className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-xl font-bold">SAVE PRODUCT</button>
            <button onClick={() => setIsAdding(false)} className="bg-zinc-800 hover:bg-zinc-700 text-white px-8 py-3 rounded-xl font-bold">CANCEL</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {db.products.map(product => (
          <div key={product.id} className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden">
            <div className="aspect-video bg-zinc-800">
              <img src={product.images[0]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold">{product.title}</h3>
                <span className="text-orange-500 font-bold">Rs. {product.price}</span>
              </div>
              <p className="text-zinc-400 text-sm line-clamp-2 mb-6">{product.description}</p>
              <button onClick={() => handleDelete(product.id)} className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                <Trash2 size={18} /> DELETE
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BannersView({ db, password, refresh, onUpload }: { db: DbData | null, password: string, refresh: () => void, onUpload: (file: File) => Promise<string> }) {
  const handleAdd = async (file: File) => {
    if (!db) return;
    const url = await onUpload(file);
    const banners = [...db.banners, { id: Date.now().toString(), url }];
    await fetch('/api/admin/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ banners, password })
    });
    refresh();
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    const banners = db.banners.filter(b => b.id !== id);
    await fetch('/api/admin/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ banners, password })
    });
    refresh();
  };

  if (!db) return null;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Slidable Banners</h2>
        <label className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 cursor-pointer">
          <Plus size={20} /> UPLOAD BANNER
          <input type="file" className="hidden" onChange={e => e.target.files?.[0] && handleAdd(e.target.files[0])} />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {db.banners.map(banner => (
          <div key={banner.id} className="relative group bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden">
            <img src={banner.url} className="w-full aspect-[21/9] object-cover" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button onClick={() => handleDelete(banner.id)} className="bg-red-600 p-4 rounded-full text-white">
                <Trash2 size={24} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsView({ db, password, refresh, onUpload }: { db: DbData | null, password: string, refresh: () => void, onUpload: (file: File) => Promise<string> }) {
  const [settings, setSettings] = useState<SettingsType | null>(null);

  useEffect(() => {
    if (db) setSettings(db.settings);
  }, [db]);

  const handleSave = async () => {
    if (!settings) return;
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings, password })
    });
    refresh();
    alert('Settings saved!');
  };

  if (!settings) return null;

  return (
    <div className="space-y-8 max-w-4xl">
      <h2 className="text-3xl font-bold">General Settings</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400">eSewa QR Code</label>
            <div className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 text-center">
              {settings.esewaQr ? (
                <img src={settings.esewaQr} className="w-48 h-48 mx-auto mb-4 rounded-xl" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-48 h-48 mx-auto mb-4 bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-600">No QR Uploaded</div>
              )}
              <label className="block w-full bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-xl cursor-pointer transition-colors">
                <Upload size={20} className="inline mr-2" /> Change QR
                <input type="file" className="hidden" onChange={async e => {
                  if (e.target.files?.[0]) {
                    const url = await onUpload(e.target.files[0]);
                    setSettings({ ...settings, esewaQr: url });
                  }
                }} />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Messenger Link</label>
              <input className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white" value={settings.messengerLink} onChange={e => setSettings({ ...settings, messengerLink: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Facebook Link</label>
              <input className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white" value={settings.facebookLink} onChange={e => setSettings({ ...settings, facebookLink: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Change Admin Password</label>
              <input type="password" placeholder="New Password" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white" value={settings.adminPassword || ''} onChange={e => setSettings({ ...settings, adminPassword: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-400">Privacy & Policy Content</label>
          <textarea className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white h-[450px]" value={settings.privacyPolicy} onChange={e => setSettings({ ...settings, privacyPolicy: e.target.value })} />
        </div>
      </div>

      <button onClick={handleSave} className="bg-orange-600 hover:bg-orange-700 text-white px-12 py-4 rounded-xl font-bold text-lg shadow-xl shadow-orange-600/20">
        SAVE ALL SETTINGS
      </button>
    </div>
  );
}
