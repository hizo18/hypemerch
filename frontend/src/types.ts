/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ProductReview {
  id: number;
  author: string;
  rating: number; // 1-5 stars
  text: string;
  date: string;
}

export interface ProductImage {
  id: number;
  productId: number;
  imagePath: string;
  isPrimary: boolean;
}

export interface Product {
  id: number;
  brand: string;
  name: string;
  /** SKU / kode model — tampil di kartu & detail produk */
  model: string;
  /** Jenis produk, mis. "Oversized T-Shirt", "Low-Top Sneaker" */
  productType: string;
  price: number;
  oldPrice?: number;
  badge?: 'new' | 'sale' | 'hot' | '';
  category: 'tees' | 'hoodies' | 'accessories' | 'sneakers' | 'headwear';
  color: string;
  icon: string;
  /** Path gambar di folder public, contoh: /images/products/onyx-tee.jpg */
  imageUrl: string;
  material: string;
  fit: string;
  description: string;
  sizes: string[];
  reviews: ProductReview[];
  stock: number;
  images?: ProductImage[];
}

export interface CartItem {
  id: string; // combo of productId + selectedSize
  product: Product;
  quantity: number;
  selectedSize: string;
}

export interface User {
  email: string;
  name: string;
  phone?: string;
  address?: string;
  isAdmin?: boolean;
}

export type CouponDiscountType = 'percent' | 'fixed' | 'free_shipping';

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: CouponDiscountType;
  /** Persen (0–100) atau nominal Rupiah untuk fixed */
  discountValue: number;
  minPurchase: number;
  /** Batas maksimal potongan untuk tipe percent */
  maxDiscount?: number;
  isActive: boolean;
  expiresAt?: string;
  usageLimit?: number;
  usedCount: number;
}

export interface Order {
  id: string;
  userEmail: string;
  items: {
    productId: number;
    name: string;
    quantity: number;
    selectedSize: string;
    price: number;
  }[];
  subtotal: number;
  discountAmount?: number;
  couponCode?: string;
  shippingCost: number;
  total: number;
  courier: {
    name: string;
    service: string;
    cost: number;
    etd: string;
  };
  paymentMethod: {
    id: string;
    name: string;
  };
  shippingAddress: string;
  shippingName: string;
  shippingPhone: string;
  status: 'Pending' | 'Paid' | 'Shipped' | 'Delivered';
  date: string;
}

export interface SupportChatMessage {
  id: string;
  email: string; // sender or target email
  sender: 'user' | 'admin' | 'system';
  text: string;
  date: string;
}

export interface SupportChatSession {
  id?: number;
  email: string;
  name: string;
  messages: SupportChatMessage[];
  lastUpdated: string;
  isResolved: boolean;
}

