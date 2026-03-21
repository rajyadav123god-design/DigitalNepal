import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Initial DB state
const initialDb = {
  settings: {
    adminPassword: bcrypt.hashSync('admin', 10), // Default password hashed
    esewaQr: '',
    messengerLink: 'https://m.me/yourprofile',
    facebookLink: 'https://facebook.com/yourpage',
    privacyPolicy: 'Your privacy is important to us...',
    termsAndConditions: 'By using our service, you agree to...',
  },
  banners: [],
  products: [],
  orders: []
};

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
} else {
  // Check if password needs hashing (if it's not a bcrypt hash)
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  if (db.settings.adminPassword && !db.settings.adminPassword.startsWith('$2')) {
    db.settings.adminPassword = bcrypt.hashSync(db.settings.adminPassword, 10);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }

  // Migration: Add termsAndConditions if missing
  if (db.settings.termsAndConditions === undefined) {
    db.settings.termsAndConditions = 'By using our service, you agree to...';
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }
}

function getDb() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function saveDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Simple token store for admin sessions
let adminToken: string | null = null;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Middleware to check admin token
  const adminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.headers.authorization;
    if (adminToken && token === adminToken) {
      next();
    } else {
      res.status(401).json({ error: 'Unauthorized' });
    }
  };

  // API Routes
  app.get('/api/db', (req, res) => {
    const db = getDb();
    const { adminPassword, ...safeSettings } = db.settings;
    res.json({ ...db, settings: safeSettings });
  });

  app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    const db = getDb();
    const isMatch = bcrypt.compareSync(password, db.settings.adminPassword);
    console.log('Login attempt:', { passwordProvided: password, isMatch });
    if (isMatch) {
      adminToken = crypto.randomBytes(32).toString('hex');
      res.json({ success: true, token: adminToken });
    } else {
      res.status(401).json({ success: false, message: 'Invalid password' });
    }
  });

  app.post('/api/admin/settings', adminAuth, (req, res) => {
    const { settings } = req.body;
    const db = getDb();
    
    // Handle password change separately to hash it
    if (settings.adminPassword) {
      settings.adminPassword = bcrypt.hashSync(settings.adminPassword, 10);
    }
    
    db.settings = { ...db.settings, ...settings };
    saveDb(db);
    res.json({ success: true });
  });

  app.post('/api/admin/upload', upload.single('file'), (req: any, res) => {
    if (!req.file) return res.status(400).send('No file uploaded');
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  app.post('/api/admin/banners', adminAuth, (req, res) => {
    const { banners } = req.body;
    const db = getDb();
    db.banners = banners;
    saveDb(db);
    res.json({ success: true });
  });

  app.post('/api/admin/products', adminAuth, (req, res) => {
    const { products } = req.body;
    const db = getDb();
    db.products = products;
    saveDb(db);
    res.json({ success: true });
  });

  app.post('/api/orders', (req, res) => {
    const order = req.body;
    const db = getDb();
    const newOrder = {
      ...order,
      id: Date.now().toString(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    db.orders.push(newOrder);
    saveDb(db);
    res.json({ success: true, orderId: newOrder.id });
  });

  app.get('/api/admin/orders', adminAuth, (req, res) => {
    const db = getDb();
    res.json(db.orders);
  });

  app.post('/api/admin/orders/status', adminAuth, (req, res) => {
    const { orderId, status } = req.body;
    const db = getDb();
    const order = db.orders.find((o: any) => o.id === orderId);
    if (order) {
      order.status = status;
      saveDb(db);
      res.json({ success: true });
    } else {
      res.status(404).send('Order not found');
    }
  });

  app.post('/api/admin/logout', (req, res) => {
    adminToken = null;
    res.json({ success: true });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
