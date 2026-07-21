/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, Order, SupportChatSession, ProductReview, Coupon, CouponDiscountType } from '../types';
import { getDiscountTypeLabel } from '../utils/couponCalculator';
import { DollarSign, ShoppingBag, Terminal, Users, Layers, TrendingUp, AlertTriangle, MessageSquare, Trash2, Edit2, Plus, Check, Star, RefreshCw, Ticket, ToggleLeft, ToggleRight, Upload } from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  coupons: Coupon[];
  onAddProduct: (
    product: Product,
    uploadData?: { imageFiles: File[]; primaryFileIndex: number } | null
  ) => void;
  onUpdateProduct: (
    product: Product,
    uploadData?: {
      imageFiles: File[];
      primaryFileIndex: number;
      primaryExistingId: number | null;
      deletedImageIds: number[];
    } | null
  ) => void;
  onDeleteProduct: (id: number) => void;
  onAddCoupon: (coupon: Coupon) => void;
  onUpdateCoupon: (coupon: Coupon) => void;
  onDeleteCoupon: (id: string) => void;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  chatSessions: SupportChatSession[];
  onReplyToChat: (email: string, text: string) => void;
  onDeleteReview: (productId: number, reviewId: number) => void;
  currentSubView?: string;
  setSubView?: (subView: string) => void;
}

export default function AdminPanel({
  products,
  coupons,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddCoupon,
  onUpdateCoupon,
  onDeleteCoupon,
  orders,
  onUpdateOrderStatus,
  chatSessions,
  onReplyToChat,
  onDeleteReview,
  currentSubView,
}: AdminPanelProps) {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    'analytics' | 'products' | 'orders' | 'chats' | 'reviews' | 'coupons'
  >('analytics');

  // Coupon editor
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [isCouponAddMode, setIsCouponAddMode] = useState(false);
  const [cpCode, setCpCode] = useState('');
  const [cpDesc, setCpDesc] = useState('');
  const [cpType, setCpType] = useState<CouponDiscountType>('percent');
  const [cpValue, setCpValue] = useState(10);
  const [cpMin, setCpMin] = useState(0);
  const [cpMaxDisc, setCpMaxDisc] = useState<number | ''>('');
  const [cpActive, setCpActive] = useState(true);
  const [cpExpires, setCpExpires] = useState('');
  const [cpLimit, setCpLimit] = useState<number | ''>('');

  useEffect(() => {
    if (currentSubView === 'coupon_config') setActiveTab('coupons');
  }, [currentSubView]);

  // Product editor state modals
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddMode, setIsAddMode] = useState<boolean>(false);

  // Form fields for product adding/editing
  const [brand, setBrand] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [price, setPrice] = useState<number>(0);
  const [category, setCategory] = useState<Product['category']>('tees');
  const [icon, setIcon] = useState<string>('👕');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [stock, setStock] = useState<number>(10);
  const [sizesStr, setSizesStr] = useState<string>('S, M, L, XL');
  
  // Image Upload additions
  const [uploadMode, setUploadMode] = useState<'url' | 'file'>('url');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<{
    key: string;
    file?: File;
    url: string;
    isPrimary: boolean;
    existingId?: number;
  }[]>([]);
  const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);

  // Chat conversation focus selection
  const [focusChatEmail, setFocusChatEmail] = useState<string>('');
  const [adminReplyText, setAdminReplyText] = useState<string>('');

  // Calculations for static metrics
  const paidOrders = orders.filter(o => o.status !== 'Pending');
  const totalRev = paidOrders.reduce((acc, o) => acc + o.total, 0);
  const lowStockCount = products.filter(p => p.stock <= 8).length;
  const activeChatsCount = chatSessions.filter(c => !c.isResolved).length;

  const startEditProduct = (p: Product) => {
    setEditingProduct(p);
    setIsAddMode(false);
    setBrand(p.brand);
    setName(p.name);
    setPrice(p.price);
    setCategory(p.category);
    setIcon(p.icon);
    setImageUrl(p.imageUrl || '');
    setDescription(p.description);
    setStock(p.stock);
    setSizesStr(p.sizes.join(', '));
    
    const hasUploadedImages = !!(p.images && p.images.length > 0);
    setUploadMode(hasUploadedImages ? 'file' : 'url');
    setImageFiles([]);
    setDeletedImageIds([]);
    if (hasUploadedImages && p.images) {
      setImagePreviews(p.images.map(img => ({
        key: `existing-${img.id}`,
        url: img.imagePath,
        isPrimary: img.isPrimary,
        existingId: img.id
      })));
    } else {
      setImagePreviews([]);
    }
  };

  const startAddProduct = () => {
    setEditingProduct(null);
    setIsAddMode(true);
    setBrand('HYPEMERCH');
    setName('Summer Oversized Tee');
    setPrice(220000);
    setCategory('tees');
    setIcon('👕');
    setImageUrl('');
    setDescription('Koleksi kustom kaos grafis dengan bahan tenun katun premium combed tipis yang sangat sejuk dipakai.');
    setStock(15);
    setSizesStr('S, M, L, XL');
    setUploadMode('url');
    setImageFiles([]);
    setImagePreviews([]);
    setDeletedImageIds([]);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sizes = sizesStr.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'new-product';
    const typeMap: Record<string, string> = {
      tees: 'T-Shirt',
      hoodies: 'Hoodie',
      sneakers: 'Sneaker',
      headwear: 'Headwear',
      accessories: 'Accessory',
    };

    if (isAddMode) {
      const newP: Product = {
        id: Date.now(),
        brand,
        name,
        model: `HM-${category.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
        productType: typeMap[category] || 'Streetwear',
        price,
        category,
        color: '#1a1a1a',
        icon,
        imageUrl: uploadMode === 'url' ? (imageUrl.trim() || `/images/products/${slug}.jpg`) : '',
        material: 'Cotton Blend',
        fit: 'Regular',
        description,
        sizes,
        reviews: [],
        stock,
      };
      
      const primaryFileCard = imagePreviews.find(img => img.isPrimary && img.file);
      const primaryFileIndex = primaryFileCard ? imageFiles.indexOf(primaryFileCard.file!) : 0;
      
      onAddProduct(newP, uploadMode === 'file' ? {
        imageFiles,
        primaryFileIndex
      } : null);
    } else if (editingProduct) {
      const updatedP: Product = {
        ...editingProduct,
        brand,
        name,
        price,
        category,
        icon,
        imageUrl: uploadMode === 'url' ? (imageUrl.trim() || editingProduct.imageUrl) : editingProduct.imageUrl,
        description,
        sizes,
        stock
      };
      
      const primaryFileCard = imagePreviews.find(img => img.isPrimary && img.file);
      const primaryFileIndex = primaryFileCard ? imageFiles.indexOf(primaryFileCard.file!) : -1;
      
      const primaryExistingCard = imagePreviews.find(img => img.isPrimary && img.existingId);
      const primaryExistingId = primaryExistingCard ? primaryExistingCard.existingId : null;

      onUpdateProduct(updatedP, uploadMode === 'file' ? {
        imageFiles,
        primaryFileIndex,
        primaryExistingId,
        deletedImageIds
      } : null);
    }

    setIsAddMode(false);
    setEditingProduct(null);
    setImageFiles([]);
    setImagePreviews([]);
    setDeletedImageIds([]);
  };

  const startAddCoupon = () => {
    setEditingCoupon(null);
    setIsCouponAddMode(true);
    setCpCode('HYPEBARU');
    setCpDesc('Deskripsi promo');
    setCpType('percent');
    setCpValue(15);
    setCpMin(100000);
    setCpMaxDisc(100000);
    setCpActive(true);
    setCpExpires('2026-12-31');
    setCpLimit(100);
  };

  const startEditCoupon = (c: Coupon) => {
    setEditingCoupon(c);
    setIsCouponAddMode(false);
    setCpCode(c.code);
    setCpDesc(c.description);
    setCpType(c.discountType);
    setCpValue(c.discountValue);
    setCpMin(c.minPurchase);
    setCpMaxDisc(c.maxDiscount ?? '');
    setCpActive(c.isActive);
    setCpExpires(c.expiresAt || '');
    setCpLimit(c.usageLimit ?? '');
  };

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Coupon = {
      id: editingCoupon?.id || `cp-${Date.now()}`,
      code: cpCode.trim().toUpperCase(),
      description: cpDesc.trim(),
      discountType: cpType,
      discountValue: cpValue,
      minPurchase: cpMin,
      maxDiscount: cpMaxDisc === '' ? undefined : Number(cpMaxDisc),
      isActive: cpActive,
      expiresAt: cpExpires || undefined,
      usageLimit: cpLimit === '' ? undefined : Number(cpLimit),
      usedCount: editingCoupon?.usedCount ?? 0,
    };
    if (isCouponAddMode) onAddCoupon(payload);
    else onUpdateCoupon(payload);
    setIsCouponAddMode(false);
    setEditingCoupon(null);
  };

  const handleSendAdminChatReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminReplyText.trim() || !focusChatEmail) return;

    onReplyToChat(focusChatEmail, adminReplyText.trim());
    setAdminReplyText('');
  };

  // Focus standard chat details
  const focusedSession = chatSessions.find(c => c.email === focusChatEmail);

  return (
    <div className="bg-[#f8fafc] text-slate-800 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Title and stats summary banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-6 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-600 font-mono text-xs font-bold uppercase mb-1">
              <Terminal size={14} /> Control Room Console
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight uppercase font-sans text-slate-900">
              Admin Executive Hub
            </h1>
          </div>

          {/* Tab buttons switcher pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'analytics', label: 'Ringkasan' },
              { id: 'products', label: 'Catalog CRUD' },
              { id: 'orders', label: 'Invoices' },
              { id: 'chats', label: 'Support Inbox' },
              { id: 'reviews', label: 'Ulasan Mod' },
              { id: 'coupons', label: 'Kupon & Diskon' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-3.5 border rounded text-xs font-mono font-bold uppercase transition-all tracking-wider cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#09090e] text-white border-[#09090e] font-black shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── TRACK 1: GENERAL ANALYTICS OVERVIEW ── */}
        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-fade-in pointer-events-auto">
            
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-sm">
                <span className="p-3 bg-green-50 text-green-600 rounded-lg border border-green-100">
                  <DollarSign size={24} />
                </span>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Pendapatan Bersih (Paid)</span>
                  <span className="text-xl font-mono font-black text-slate-900">
                    Rp {totalRev.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-sm">
                <span className="p-3 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
                  <ShoppingBag size={24} />
                </span>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Total Transaksi Masuk</span>
                  <span className="text-xl font-mono font-black text-slate-900">
                    {orders.length} Invoices
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-sm">
                <span className="p-3 bg-red-50 text-red-600 rounded-lg border border-red-100">
                  <AlertTriangle size={24} />
                </span>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Peringatan Menipis (Stock ≤ 8)</span>
                  <span className="text-xl font-mono font-black text-red-650">
                    {lowStockCount} Items
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-sm">
                <span className="p-3 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100">
                  <MessageSquare size={24} />
                </span>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Chat Pelanggan Masuk</span>
                  <span className="text-xl font-mono font-black text-indigo-600">
                    {activeChatsCount} Sesi Aktif
                  </span>
                </div>
              </div>

            </div>

            {/* Sub content chart grids and info */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left section detailed system console */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 relative overflow-hidden shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 uppercase mb-4 font-sans tracking-tight">Status Operasi Toko</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-6">
                  Menjalankan log server secara virtual untuk checkout, invoice generator, dan system payment gateway. Seluruh database disimpan di browser client secara terenkripsi (Local Storage).
                </p>

                {/* Simulated Log actions terminal mockup */}
                <div className="bg-slate-950 rounded-md p-4 font-mono text-[11px] text-green-400 space-y-1.5 border border-slate-800 max-h-56 overflow-y-auto">
                  <div className="text-slate-500">[{new Date().toISOString()}] BOOTSTRAPPING SYSTEM MODULES... SUCCESS</div>
                  <div className="text-slate-500">[{new Date().toISOString()}] ATTACHED LOCALSTORE METADATA FOR DEV VERIFICATION</div>
                  <div className="text-slate-500">[{new Date().toISOString()}] TOTAL {products.length} CATALOG PRODUCTS INDEXED</div>
                  <div className="text-amber-400">💥 WARNING: LOW STOCK TRIGGER DI DETEKSI PADA {lowStockCount} PRODUK EXCLUSIVE SEGERA RESTOCK!</div>
                  <div className="text-indigo-400">📢 SERVER UPDATE: CUSTOMER SUPPORT CHAT IS READY FOR BACK-AND-FORTH RESPONSES</div>
                </div>
              </div>

              {/* Right section store settings helper */}
              <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-xl flex flex-col justify-between shadow-sm">
                <div>
                  <h4 className="font-bold font-sans uppercase mb-2 text-amber-600 text-sm">Informasi Penguji</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Setiap aksi menambahkan produk, mengubah stok kargo, menyetujui ulasan, mendispatch barang orderan, hingga merespon help desk support dapat diuji secara realtime. Store ini terintegrasi penuh!
                  </p>
                </div>
                <button
                  onClick={() => {
                    localStorage.clear();
                    window.location.reload();
                  }}
                  className="w-full py-2.5 mt-5 bg-red-50 border border-red-200 hover:bg-red-100 text-red-600 text-xs font-mono rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw size={12} /> Reset Ulang Seluruh Database
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ── TRACK 2: PRODUCTS CRUD WRAPPER ── */}
        {activeTab === 'products' && (
          <div className="space-y-8 animate-fade-in pointer-events-auto">
            
            {/* Split layout: Editor panel & Table View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Product Edit / Add form (5 columns) */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 h-fit shadow-sm">
                <div className="flex justify-between items-center mb-6 pb-2.5 border-b border-slate-200">
                  <h3 className="font-black text-lg font-sans uppercase text-slate-900">
                    {editingProduct ? 'Ubah Data Produk' : isAddMode ? 'Tambah Rilisan Baru' : 'Pilih Produk di Kanan'}
                  </h3>
                  {!isAddMode && !editingProduct && (
                    <button
                      onClick={startAddProduct}
                      className="py-1.5 px-3 bg-[#09090e] hover:bg-slate-800 text-white text-[11px] font-bold uppercase rounded flex items-center gap-1 cursor-pointer shadow-sm"
                    >
                      <Plus size={12} /> Tambah Baru
                    </button>
                  )}
                </div>

                {(!isAddMode && !editingProduct) ? (
                  <div className="text-center py-20 text-slate-400 font-mono text-xs">
                    Silakan klik tombol Edit (ikon pinsil) pada salah satu produk di daftar tabel sebelah kanan untuk menyesuaikan stok/harga, atau klik tombol Tambah Baru di atas!
                  </div>
                ) : (
                  <form onSubmit={handleProductSubmit} className="space-y-4">
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Brand Name:</label>
                        <input
                          required
                          type="text"
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Category Rilisan:</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white cursor-pointer"
                        >
                          <option value="tees">Tees (T-Shirt)</option>
                          <option value="hoodies">Hoodies & Sweaters</option>
                          <option value="sneakers">Sneakers</option>
                          <option value="accessories">Accessories Bag</option>
                          <option value="headwear">Headwear Caps</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Nama Produk:</label>
                      <input
                        required
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-2">
                        <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Harga (IDR):</label>
                        <input
                          required
                          type="number"
                          value={price}
                          onChange={(e) => setPrice(+e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Stock Qty:</label>
                        <input
                          required
                          type="number"
                          value={stock}
                          onChange={(e) => setStock(+e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Emoji Icon:</label>
                        <input
                          required
                          type="text"
                          value={icon}
                          onChange={(e) => setIcon(e.target.value)}
                          className="w-full text-center bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Sizes (split with comma):</label>
                        <input
                          required
                          type="text"
                          value={sizesStr}
                          onChange={(e) => setSizesStr(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white"
                        />
                      </div>
                    </div>

                     <div>
                      <label className="block text-xs font-mono text-slate-500 uppercase mb-2">Gambar Produk:</label>
                      <div className="flex gap-2 mb-2">
                        <button
                          type="button"
                          onClick={() => setUploadMode('url')}
                          className={`flex-1 py-1.5 px-3 text-xs font-mono rounded border transition-all cursor-pointer ${
                            uploadMode === 'url'
                              ? 'bg-slate-900 border-slate-900 text-white font-bold font-sans'
                              : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-105'
                          }`}
                        >
                          Tautan URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setUploadMode('file')}
                          className={`flex-1 py-1.5 px-3 text-xs font-mono rounded border transition-all cursor-pointer ${
                            uploadMode === 'file'
                              ? 'bg-slate-900 border-slate-900 text-white font-bold font-sans'
                              : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-105'
                          }`}
                        >
                          Pilih File
                        </button>
                      </div>

                      {uploadMode === 'url' ? (
                        <input
                          type="text"
                          placeholder="Contoh: /images/products/tee.jpg atau https://..."
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white"
                        />
                      ) : (
                        <div className="space-y-4">
                          <div className="flex items-center justify-center w-full">
                            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                              <div className="flex flex-col items-center justify-center pt-2 pb-2">
                                <Upload className="w-5 h-5 mb-1 text-slate-400 animate-pulse" />
                                <p className="text-xs text-slate-500 font-mono text-center">
                                  Pilih foto produk (Bisa pilih sekaligus banyak)
                                </p>
                                <p className="text-[9px] text-slate-400">PNG, JPG, JPEG atau WEBP (Maks. 2MB)</p>
                              </div>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => {
                                  const files = Array.from(e.target.files || []);
                                  if (files.length === 0) return;
                                  
                                  const newPreviews = files.map((file, index) => {
                                    const key = `new-${Date.now()}-${index}-${Math.random()}`;
                                    return {
                                      key,
                                      file,
                                      url: URL.createObjectURL(file),
                                      isPrimary: false
                                    };
                                  });
                                  
                                  setImageFiles(prev => [...prev, ...files]);
                                  setImagePreviews(prev => {
                                    const updated = [...prev, ...newPreviews];
                                    if (!updated.some(img => img.isPrimary)) {
                                      updated[0].isPrimary = true;
                                    }
                                    return updated;
                                  });
                                }}
                              />
                            </label>
                          </div>

                          {imagePreviews.length > 0 && (
                            <div>
                              <p className="text-[10px] font-mono text-slate-400 uppercase mb-2">Daftar Foto Produk (Klik Bintang untuk Thumbnail Utama):</p>
                              <div className="grid grid-cols-3 gap-3">
                                {imagePreviews.map((img) => {
                                  let finalUrl = img.url;
                                  if (img.existingId && !finalUrl.startsWith('http') && !finalUrl.startsWith('data:')) {
                                    finalUrl = `http://localhost:8000${finalUrl}`;
                                  }
                                  
                                  return (
                                    <div
                                      key={img.key}
                                      className={`relative rounded border p-1 bg-white flex flex-col justify-between group transition-all ${
                                        img.isPrimary ? 'border-amber-400 ring-2 ring-amber-400/20' : 'border-slate-200'
                                      }`}
                                    >
                                      <div className="relative aspect-square w-full bg-slate-50 flex items-center justify-center overflow-hidden rounded">
                                        <img src={finalUrl} alt="Preview" className="h-full w-full object-cover" />
                                        
                                        {/* Primary Star Button */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setImagePreviews(prev => prev.map(p => ({
                                              ...p,
                                              isPrimary: p.key === img.key
                                            })));
                                          }}
                                          className={`absolute top-1 left-1 p-1 rounded-full shadow-md transition-colors cursor-pointer ${
                                            img.isPrimary ? 'bg-amber-400 text-black' : 'bg-black/60 text-white hover:bg-black/80'
                                          }`}
                                          title={img.isPrimary ? 'Thumbnail Utama' : 'Jadikan Utama'}
                                        >
                                          <Star size={12} fill={img.isPrimary ? 'currentColor' : 'none'} />
                                        </button>

                                        {/* Delete Button */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (img.existingId) {
                                              setDeletedImageIds(prev => [...prev, img.existingId!]);
                                            } else if (img.file) {
                                              setImageFiles(prev => prev.filter(f => f !== img.file));
                                            }
                                            const remaining = imagePreviews.filter(p => p.key !== img.key);
                                            if (img.isPrimary && remaining.length > 0) {
                                              remaining[0].isPrimary = true;
                                            }
                                            setImagePreviews(remaining);
                                          }}
                                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full shadow-md hover:bg-red-650 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                        >
                                          <Trash2 size={12} />
                                        </button>
                                      </div>
                                      
                                      <div className="mt-1 flex items-center justify-between text-[9px] font-mono px-1">
                                        <span className="text-slate-400 truncate max-w-[50px]">
                                          {img.existingId ? 'Database' : 'Baru'}
                                        </span>
                                        {img.isPrimary && (
                                          <span className="text-amber-500 font-bold">Utama</span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-500 uppercase mb-1">Deskripsi Desain:</label>
                      <textarea
                        required
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded text-slate-800 resize-none focus:outline-none focus:border-slate-400 focus:bg-white font-sans"
                      />
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => { setIsAddMode(false); setEditingProduct(null); }}
                        className="flex-grow py-2.5 border border-slate-200 hover:bg-slate-50 transition-colors text-xs text-slate-650 font-mono rounded cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="flex-grow py-2.5 bg-[#09090e] hover:bg-slate-800 text-white font-black font-mono text-xs rounded uppercase cursor-pointer"
                      >
                        {isAddMode ? 'Tambahkan Produk ✓' : 'Update Produk ✓'}
                      </button>
                    </div>

                  </form>
                )}
              </div>

              {/* Products listing Table (7 columns) */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-extrabold uppercase font-sans text-slate-900">Daftar Inventaris</h3>
                  <span className="text-xs font-mono text-slate-450">{products.length} Items Indexed</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-450 font-mono">
                        <th className="pb-3 pr-2">Item</th>
                        <th className="pb-3 text-center">Stok</th>
                        <th className="pb-3">Harga</th>
                        <th className="pb-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {products.map(p => (
                        <tr key={p.id} className="group hover:bg-slate-50/50">
                          <td className="py-3.5 pr-2">
                            <div className="flex items-center gap-2.5 font-sans">
                              <span className="text-2xl">{p.icon}</span>
                              <div>
                                <span className="text-[9px] font-mono text-amber-600 block uppercase tracking-wider">{p.brand}</span>
                                <span className="font-bold text-slate-900 block truncate max-w-44 leading-tight">{p.name}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 text-center">
                            <span className={`px-2 py-0.5 rounded font-bold ${
                              p.stock <= 8 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
                            }`}>
                              {p.stock} pcs
                            </span>
                          </td>
                          <td className="py-3.5 text-slate-700">Rp {p.price.toLocaleString('id-ID')}</td>
                          <td className="py-3.5">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => startEditProduct(p)}
                                className="p-1.5 bg-slate-50 border border-slate-200 hover:border-slate-400 text-slate-650 hover:text-slate-900 rounded cursor-pointer"
                                title="Edit"
                              >
                                <Edit2 size={12} />
                              </button>
                              <button
                                onClick={() => onDeleteProduct(p.id)}
                                className="p-1.5 bg-red-50 border border-red-100 hover:bg-red-100 text-red-600 rounded cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ── TRACK 3: ORDERS LIFECYCLE DISPATCH LIST ── */}
        {activeTab === 'orders' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 animate-fade-in pointer-events-auto shadow-sm">
            
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-slate-200">
              <h3 className="font-extrabold uppercase font-sans text-slate-900 text-lg">Manajemen Invoice Toko</h3>
              <span className="text-xs font-mono text-slate-500">Total {orders.length} Transaksi Terdata</span>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-20 text-slate-400 font-mono text-xs">
                Belum ada order masuk dari pelanggan. Coba simulasikan pesanan di checkout untuk melihat update.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 font-mono">
                      <th className="pb-3">Kode Order / Tanggal</th>
                      <th className="pb-3">Pelanggan / Alamat</th>
                      <th className="pb-3 text-right">Tagihan</th>
                      <th className="pb-3 text-center">Status Transaksi</th>
                      <th className="pb-3 text-center">Tindakan Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50/50">
                        <td className="py-4">
                          <span className="font-bold text-amber-600 block">{order.id}</span>
                          <span className="text-[10px] text-slate-500 block">{order.date}</span>
                        </td>
                        <td className="py-4 max-w-64 font-sans text-slate-700">
                          <div><strong>{order.shippingName}</strong> ({order.userEmail})</div>
                          <div className="text-[10px] text-slate-550 truncate leading-relaxed">Tujuan: {order.shippingAddress}</div>
                        </td>
                        <td className="py-4 text-right font-bold text-slate-900">Rp {order.total.toLocaleString('id-ID')}</td>
                        <td className="py-4 text-center">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                            order.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            order.status === 'Paid' ? 'bg-green-50 text-green-700 border border-green-200' :
                            order.status === 'Shipped' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                            'bg-slate-50 text-slate-600 border border-slate-200'
                          }`}>
                            {order.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          <select
                            value={order.status}
                            onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as any)}
                            className="bg-slate-50 border border-slate-200 py-1 px-2.5 rounded text-[10px] text-slate-800 focus:outline-none cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Paid">Lunas (Paid)</option>
                            <option value="Shipped">Kirim (Shipped)</option>
                            <option value="Delivered">Tiba (Delivered)</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        )}

        {/* ── TRACK 4: LIVE SUPPORT INBOX CONSOLE ── */}
        {activeTab === 'chats' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in pointer-events-auto">
            
            {/* Chats List sidebar (5 columns) */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 h-fit shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-extrabold uppercase font-sans text-sm tracking-widest text-slate-500">
                  Sesi Helpdesk Aktif
                </h3>
                <button onClick={() => window.location.reload()} className="p-1.5 bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer rounded" title="Refresh Inbox">
                  <RefreshCw size={14} />
                </button>
              </div>

              {chatSessions.length === 0 ? (
                <div className="text-center py-12 text-slate-400 font-mono text-xs">
                  Tidak ada pesan dukungan dari pelanggan terbaru.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {chatSessions.map(sess => (
                    <button
                      key={sess.email}
                      onClick={() => setFocusChatEmail(sess.email)}
                      className={`w-full text-left p-3.5 rounded border transition-all flex flex-col justify-between cursor-pointer ${
                        focusChatEmail === sess.email
                          ? 'bg-amber-50 border-amber-400'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1.5 w-full">
                        <span className="font-bold text-xs text-slate-800 uppercase block leading-tight truncate max-w-44">{sess.name}</span>
                        <span className="text-[9px] font-mono text-slate-400">{sess.lastUpdated.split('T')[0]}</span>
                      </div>
                      
                      <div className="flex justify-between items-center w-full">
                        <span className="text-[10px] font-mono text-slate-600 block truncate max-w-48">
                          {sess.messages[sess.messages.length - 1]?.text || 'No messages'}
                        </span>
                        
                        <span className={`px-2 py-0.25 text-[8px] font-bold font-mono rounded ${
                          sess.isResolved ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {sess.isResolved ? 'RESOLVED' : 'UNREAD'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Back-and-forth chat frame (7 columns) */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between min-h-125 shadow-sm">
              
              {!focusChatEmail ? (
                <div className="flex-grow flex flex-col justify-center items-center text-center p-8 text-slate-400 font-mono text-xs">
                  <div className="p-2.5 bg-slate-50 text-slate-400 border border-slate-200 rounded-full mb-3">
                    <MessageSquare size={24} />
                  </div>
                  Silakan pillih salah satu sesi konsumen di sebelah kiri untuk membuka layar live chat dukungan & FAQ helper!
                </div>
              ) : (
                <>
                  {/* Chat header */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 uppercase font-sans">
                        Helpdesk: {focusedSession?.name}
                      </h4>
                      <span className="text-[10px] font-mono text-slate-500">{focusedSession?.email}</span>
                    </div>

                    <span className="text-[10px] font-mono text-amber-600 font-bold bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                      Session Active
                    </span>
                  </div>

                  {/* Messages container list */}
                  <div className="flex-grow max-h-80 overflow-y-auto space-y-3 p-2 mb-4">
                    {focusedSession?.messages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-3 text-xs max-w-sm rounded-lg ${
                          msg.sender === 'admin'
                            ? 'bg-slate-900 text-white border border-slate-800 rounded-tr-none text-right shadow-sm'
                            : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                        }`}>
                          <span className="text-[9px] font-mono text-slate-450 uppercase block mb-1">
                            {msg.sender === 'admin' ? 'STAFF REPLY' : 'CUSTOMER'}
                          </span>
                          <span className="font-sans leading-relaxed block">{msg.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reply form text input */}
                  <form onSubmit={handleSendAdminChatReply} className="pt-4 border-t border-slate-200 flex gap-2">
                    <input
                      required
                      type="text"
                      placeholder="Ketik balasan live admin di sini..."
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      className="flex-grow bg-slate-50 border border-slate-200 text-xs text-slate-800 px-4 py-3 rounded focus:outline-none focus:border-slate-400 focus:bg-white font-sans font-semibold shadow-inner"
                    />
                    <button
                      type="submit"
                      className="bg-[#09090e] hover:bg-slate-800 font-bold uppercase transition-all px-6 text-white text-xs font-mono rounded cursor-pointer"
                    >
                      KIRIM ✓
                    </button>
                  </form>
                </>
              )}

            </div>

          </div>
        )}

        {/* ── TRACK 6: COUPON MANAGER ── */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in pointer-events-auto">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit">
              <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3">
                <h3 className="font-extrabold uppercase text-slate-900 flex items-center gap-2">
                  <Ticket className="text-amber-600" size={18} />
                  {isCouponAddMode ? 'Tambah Kupon' : editingCoupon ? 'Edit Kupon' : 'Form Kupon'}
                </h3>
                <button
                  onClick={startAddCoupon}
                  className="py-1.5 px-3 bg-amber-500 text-black text-[10px] font-bold uppercase rounded cursor-pointer flex items-center gap-1"
                >
                  <Plus size={12} /> Baru
                </button>
              </div>

              {(isCouponAddMode || editingCoupon) ? (
                <form onSubmit={handleCouponSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">Kode Kupon</label>
                    <input
                      required
                      value={cpCode}
                      onChange={e => setCpCode(e.target.value.toUpperCase())}
                      className="w-full border p-2.5 rounded uppercase font-mono focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 uppercase block mb-1">Deskripsi</label>
                    <input
                      required
                      value={cpDesc}
                      onChange={e => setCpDesc(e.target.value)}
                      className="w-full border p-2.5 rounded focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-500 uppercase block mb-1">Tipe Diskon</label>
                      <select
                        value={cpType}
                        onChange={e => setCpType(e.target.value as CouponDiscountType)}
                        className="w-full border p-2.5 rounded cursor-pointer"
                      >
                        <option value="percent">Persentase (%)</option>
                        <option value="fixed">Nominal (Rp)</option>
                        <option value="free_shipping">Gratis Ongkir</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-500 uppercase block mb-1">
                        Nilai {cpType === 'percent' ? '(%)' : cpType === 'fixed' ? '(Rp)' : '—'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        disabled={cpType === 'free_shipping'}
                        value={cpValue}
                        onChange={e => setCpValue(+e.target.value)}
                        className="w-full border p-2.5 rounded disabled:bg-slate-100"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-500 uppercase block mb-1">Min. Belanja (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={cpMin}
                        onChange={e => setCpMin(+e.target.value)}
                        className="w-full border p-2.5 rounded"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-500 uppercase block mb-1">Max Diskon (opsional)</label>
                      <input
                        type="number"
                        min={0}
                        disabled={cpType !== 'percent'}
                        value={cpMaxDisc}
                        onChange={e => setCpMaxDisc(e.target.value === '' ? '' : +e.target.value)}
                        className="w-full border p-2.5 rounded disabled:bg-slate-100"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-500 uppercase block mb-1">Kadaluarsa</label>
                      <input
                        type="date"
                        value={cpExpires}
                        onChange={e => setCpExpires(e.target.value)}
                        className="w-full border p-2.5 rounded"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-500 uppercase block mb-1">Limit Pakai</label>
                      <input
                        type="number"
                        min={0}
                        value={cpLimit}
                        onChange={e => setCpLimit(e.target.value === '' ? '' : +e.target.value)}
                        placeholder="Kosong = unlimited"
                        className="w-full border p-2.5 rounded"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCpActive(!cpActive)}
                    className={`flex items-center gap-2 py-2 px-3 rounded border w-full cursor-pointer ${
                      cpActive ? 'bg-green-50 border-green-200 text-green-700' : 'bg-slate-50 text-slate-500'
                    }`}
                  >
                    {cpActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    {cpActive ? 'Status: Aktif' : 'Status: Nonaktif'}
                  </button>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCouponAddMode(false);
                        setEditingCoupon(null);
                      }}
                      className="flex-1 py-2.5 border rounded font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-[#09090e] text-white rounded font-bold uppercase cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-slate-500 text-sm">Pilih kupon dari daftar atau klik &quot;Baru&quot; untuk membuat promo.</p>
              )}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-extrabold uppercase text-slate-900">Daftar Kupon Aktif</h3>
                <span className="text-xs font-mono text-slate-500">{coupons.length} kupon</span>
              </div>
              <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-1">
                {coupons.length === 0 ? (
                  <p className="text-center text-slate-400 py-12 text-xs">Belum ada kupon. Tambahkan dari form kiri.</p>
                ) : (
                  coupons.map(c => (
                    <div
                      key={c.id}
                      className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        c.isActive ? 'border-slate-200 bg-slate-50' : 'border-red-100 bg-red-50/50 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-black text-amber-600">{c.code}</span>
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-white border rounded">
                            {getDiscountTypeLabel(c.discountType)}
                          </span>
                          {!c.isActive && (
                            <span className="text-[9px] text-red-600 font-bold">NONAKTIF</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600">{c.description}</p>
                        <p className="text-[10px] font-mono text-slate-400 mt-1">
                          {c.discountType === 'percent' && `${c.discountValue}%`}
                          {c.discountType === 'fixed' && `Rp ${c.discountValue.toLocaleString('id-ID')}`}
                          {c.discountType === 'free_shipping' && 'Gratis ongkir'}
                          {' · '}Min Rp {c.minPurchase.toLocaleString('id-ID')}
                          {' · '}Terpakai: {c.usedCount}
                          {c.usageLimit != null ? `/${c.usageLimit}` : ''}
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => startEditCoupon(c)}
                          className="p-2 border rounded hover:bg-white cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => onDeleteCoupon(c.id)}
                          className="p-2 bg-red-50 border border-red-100 text-red-600 rounded cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── TRACK 5: REVIEWS MODERATION PANEL ── */}
        {activeTab === 'reviews' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 animate-fade-in pointer-events-auto shadow-sm">
            
            <div className="flex justify-between items-center mb-6 pb-2.5 border-b border-slate-200">
              <h3 className="font-extrabold uppercase font-sans text-slate-900 text-lg">Moderasi Ulasan Konsumen</h3>
              <span className="text-xs font-mono text-slate-450">Mencegah Spam / SARA</span>
            </div>

            <div className="space-y-4">
              {products.flatMap(p => p.reviews.map(r => ({ product: p, review: r }))).length === 0 ? (
                <div className="text-center py-20 text-slate-400 font-mono text-xs">
                  Belum ada ulasan yang ditinggalkan oleh konsumen di halaman barang.
                </div>
              ) : (
                products.flatMap(p => p.reviews.map(r => (
                  <div key={r.id} className="bg-slate-50 border border-slate-200 p-4.5 rounded-lg flex items-center justify-between gap-6 shadow-sm">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-900 font-sans">{r.author}</span>
                        <span className="text-[10px] font-mono text-slate-500 font-semibold">di produk "{p.name}"</span>
                        <div className="flex text-amber-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={10} className={i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs italic text-slate-600 font-sans">"{r.text}"</p>
                    </div>

                    <button
                      onClick={() => onDeleteReview(p.id, r.id)}
                      className="p-2 bg-red-50 border border-red-100 text-red-650 hover:bg-red-100 hover:text-red-700 rounded cursor-pointer transition-all"
                      title="Hapus ulasan spam"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )))
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
