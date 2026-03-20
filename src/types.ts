export interface Settings {
  adminPassword?: string;
  esewaQr: string;
  messengerLink: string;
  facebookLink: string;
  privacyPolicy: string;
}

export interface Banner {
  id: string;
  url: string;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  images: string[];
}

export interface Order {
  id: string;
  productId: string;
  productTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentScreenshot: string;
  status: 'pending' | 'confirmed' | 'rejected';
  createdAt: string;
}

export interface DbData {
  settings: Settings;
  banners: Banner[];
  products: Product[];
  orders: Order[];
}
