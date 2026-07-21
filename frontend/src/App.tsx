/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCatalog from './components/ProductCatalog';
import ProductDetail from './components/ProductDetail';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import AccountSystem from './components/AccountSystem';
import AdminPanel from './components/AdminPanel';
import CustomerSupport from './components/CustomerSupport';
import { Product, CartItem, User, Order, SupportChatSession, SupportChatMessage, ProductReview, Coupon } from './types';
import { normalizeCouponCode } from './utils/couponCalculator';
import { api } from './utils/api';

export default function App() {
  // Views navigation
  const [currentView, setView] = useState<string>('catalog');
  const [currentSubView, setSubView] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Local persistence & API synchronization
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chatSessions, setChatSessions] = useState<SupportChatSession[]>([]);
  const [wishlist, setWishlist] = useState<Set<number>>(new Set());
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  const isAdminReviewer = !!currentUser?.isAdmin;

  // Global toast message notification banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper: trigger toast
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Helper: Fetch authenticated user data (Orders + Chat Session)
  const fetchUserData = async () => {
    try {
      // Load user orders
      const orderRes = await api.get('/orders');
      if (orderRes.data && orderRes.data.data) {
        setOrders(orderRes.data.data);
      }
      // Load user chat session
      const chatRes = await api.get('/chat/session');
      if (chatRes.data && chatRes.data.data) {
        setChatSessions([chatRes.data.data]);
      }
    } catch (err) {
      console.error('Gagal memuat data pengguna:', err);
    }
  };

  // Helper: Fetch administrator data (All Orders + All Chat Sessions)
  const fetchAdminData = async () => {
    try {
      // Load all invoices
      const orderRes = await api.get('/orders');
      if (orderRes.data && orderRes.data.data) {
        setOrders(orderRes.data.data);
      }
      // Load all chat sessions
      const chatRes = await api.get('/admin/chats');
      if (chatRes.data && chatRes.data.data) {
        setChatSessions(chatRes.data.data);
      }
    } catch (err) {
      console.error('Gagal memuat data admin:', err);
    }
  };

  // Initialize DB data from API or localStorage
  useEffect(() => {
    // 1. Fetch public catalog products
    const loadProducts = async () => {
      try {
        const res = await api.get('/products');
        if (res.data && res.data.data) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error('Gagal memuat produk dari API:', err);
      }
    };
    loadProducts();

    // 2. Fetch active coupons
    const loadCoupons = async () => {
      try {
        const res = await api.get('/coupons');
        if (res.data && res.data.data) {
          setCoupons(res.data.data);
        }
      } catch (err) {
        console.error('Gagal memuat kupon dari API:', err);
      }
    };
    loadCoupons();

    // 3. Load Cart (localStorage only)
    const savedCart = localStorage.getItem('hype_cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }

    // 4. Load Wishlist (localStorage only)
    const savedWish = localStorage.getItem('hype_wishlist');
    if (savedWish) {
      setWishlist(new Set(JSON.parse(savedWish)));
    }

    // 5. Load User Profile and dependent data if token exists
    const token = localStorage.getItem('hype_auth_token');
    const savedUser = localStorage.getItem('hype_active_user');
    if (token) {
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
      
      const fetchProfile = async () => {
        try {
          const res = await api.get('/profile');
          if (res.data && res.data.user) {
            const user = res.data.user;
            setCurrentUser(user);
            localStorage.setItem('hype_active_user', JSON.stringify(user));
            
            // Fetch relevant orders & chats based on role
            if (user.isAdmin) {
              fetchAdminData();
            } else {
              fetchUserData();
            }
          }
        } catch (err) {
          console.error('Sesi token kedaluwarsa atau tidak valid.', err);
          localStorage.removeItem('hype_auth_token');
          localStorage.removeItem('hype_active_user');
          setCurrentUser(null);
        }
      };
      fetchProfile();
    }

    // Listener for global unauthorized events (from API client)
    const handleUnauthorized = () => {
      setCurrentUser(null);
      setOrders([]);
      setChatSessions([]);
      setView('catalog');
      triggerToast('🔒 Sesi Anda telah berakhir. Silakan masuk kembali.');
    };

    window.addEventListener('hype_unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('hype_unauthorized', handleUnauthorized);
    };
  }, []);

  // Route guarding for administrator role
  useEffect(() => {
    if (currentView === 'admin' && (!currentUser || !currentUser.isAdmin)) {
      setView('catalog');
      setSubView('home');
      triggerToast('⚠️ Akses Ditolak: Halaman Admin hanya untuk Administrator.');
    }
  }, [currentView, currentUser]);

  // Admin: mode review only — blokir checkout & keranjang transaksi
  useEffect(() => {
    if (!isAdminReviewer) return;
    if (currentView === 'checkout' || currentView === 'cart') {
      setView('admin');
      setSubView('overview');
      triggerToast('🔒 Mode Admin: hanya review katalog. Checkout dinonaktifkan.');
    }
  }, [currentView, isAdminReviewer]);

  // ── ADMIN COUPON CRUD ACTIONS ──
  const handleAddCoupon = async (coupon: Coupon) => {
    try {
      const res = await api.post('/admin/coupons', {
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discountType,
        discount_value: coupon.discountValue,
        min_purchase: coupon.minPurchase,
        max_discount: coupon.maxDiscount,
        is_active: coupon.isActive,
        expires_at: coupon.expiresAt,
        usage_limit: coupon.usageLimit,
      });
      if (res.data && res.data.data) {
        const newC = res.data.data;
        setCoupons(prev => [newC, ...prev]);
        triggerToast(`✨ Kupon "${newC.code}" disimpan.`);
      }
    } catch (err: any) {
      triggerToast('❌ Gagal tambah kupon: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleUpdateCoupon = async (updated: Coupon) => {
    try {
      const res = await api.put(`/admin/coupons/${updated.id}`, {
        code: updated.code,
        description: updated.description,
        discount_type: updated.discountType,
        discount_value: updated.discountValue,
        min_purchase: updated.minPurchase,
        max_discount: updated.maxDiscount,
        is_active: updated.isActive,
        expires_at: updated.expiresAt,
        usage_limit: updated.usageLimit,
      });
      if (res.data && res.data.data) {
        const newC = res.data.data;
        setCoupons(prev => prev.map(c => c.id === newC.id ? newC : c));
        triggerToast(`💾 Kupon "${newC.code}" diperbarui.`);
      }
    } catch (err: any) {
      triggerToast('❌ Gagal update kupon: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      await api.delete(`/admin/coupons/${id}`);
      setCoupons(prev => prev.filter(c => c.id !== id));
      triggerToast(`🗑️ Kupon berhasil dihapus.`);
    } catch (err: any) {
      triggerToast('❌ Gagal hapus kupon: ' + (err.response?.data?.message || err.message));
    }
  };

  // ── CART HANDLING STATE MACHINE ──
  const handleAddToCart = (product: Product, size?: string) => {
    if (isAdminReviewer) {
      triggerToast('🔒 Akun admin hanya untuk review produk — tidak bisa menambah ke keranjang.');
      return;
    }
    const selectedSize = size || product.sizes[0] || 'One Size';
    const itemId = `${product.id}-${selectedSize}`;

    setCart(prev => {
      const existing = prev.find(item => item.id === itemId);
      let newCart: CartItem[] = [];

      if (existing) {
        newCart = prev.map(item =>
          item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        newCart = [...prev, { id: itemId, product, quantity: 1, selectedSize }];
      }

      localStorage.setItem('hype_cart', JSON.stringify(newCart));
      return newCart;
    });

    triggerToast(`🛒 ${product.name} (${selectedSize}) ditambahkan!`);
  };

  const handleUpdateCartQuantity = (id: string, amount: number) => {
    setCart(prev => {
      const target = prev.find(i => i.id === id);
      if (!target) return prev;

      const newQty = target.quantity + amount;
      let newCart: CartItem[] = [];

      if (newQty <= 0) {
        newCart = prev.filter(i => i.id !== id);
      } else {
        newCart = prev.map(i => i.id === id ? { ...i, quantity: newQty } : i);
      }

      localStorage.setItem('hype_cart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const handleRemoveCartItem = (id: string) => {
    setCart(prev => {
      const target = prev.find(item => item.id === id);
      const newCart = prev.filter(item => item.id !== id);
      localStorage.setItem('hype_cart', JSON.stringify(newCart));
      if (target) {
        triggerToast(`🗑️ ${target.product.name} dihapus dari keranjang.`);
      }
      return newCart;
    });
  };

  const handleClearCart = () => {
    setCart([]);
    localStorage.removeItem('hype_cart');
  };

  // ── WISHLIST TOGGLE ──
  const handleToggleWishlist = (id: number) => {
    setWishlist(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        triggerToast('💔 Dihapus dari wishlist.');
      } else {
        next.add(id);
        triggerToast('❤️ Disimpan ke wishlist!');
      }
      localStorage.setItem('hype_wishlist', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  // ── CHECKOUT ORDER PROCESSOR & STOCK DEDUCTOR ──
  const handleSubmitOrder = async (newOrder: Order) => {
    if (isAdminReviewer) {
      triggerToast('🔒 Admin tidak dapat menyelesaikan pembayaran.');
      return;
    }

    try {
      const payload = {
        items: newOrder.items.map(i => ({
          product_id: i.productId,
          quantity: i.quantity,
          selected_size: i.selectedSize,
        })),
        shipping_name: newOrder.shippingName,
        shipping_phone: newOrder.shippingPhone,
        shipping_address: newOrder.shippingAddress,
        courier_name: newOrder.courier.name,
        courier_service: newOrder.courier.service,
        courier_cost: newOrder.courier.cost,
        courier_etd: newOrder.courier.etd,
        payment_id: newOrder.paymentMethod.id,
        payment_name: newOrder.paymentMethod.name,
        coupon_code: newOrder.couponCode || null,
        status: 'Paid', // Order automatically paid as payment gateway is skipped
      };

      const res = await api.post('/orders', payload);
      if (res.data && res.data.data) {
        const dbOrder = res.data.data;
        // Prepend new order locally
        setOrders(prev => [dbOrder, ...prev]);

        // Refresh products catalog to reflect depleted stock
        const prodRes = await api.get('/products');
        if (prodRes.data && prodRes.data.data) {
          setProducts(prodRes.data.data);
        }

        // Refresh coupons usage count
        const coupRes = await api.get('/coupons');
        if (coupRes.data && coupRes.data.data) {
          setCoupons(coupRes.data.data);
        }

        triggerToast('💸 Pembayaran Berhasil! Pesanan Anda telah diterima.');
      }
    } catch (err: any) {
      console.error(err);
      triggerToast('❌ Gagal memproses pesanan: ' + (err.response?.data?.message || err.message));
    }
  };

  // ── USER AUTH STATE ACTIONS ──
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('hype_active_user', JSON.stringify(user));
    if (user.isAdmin) {
      handleClearCart();
      fetchAdminData();
      setView('admin');
      setSubView('overview');
      triggerToast(`🛡️ Mode Admin aktif — review katalog & kelola toko. Checkout dinonaktifkan.`);
    } else {
      fetchUserData();
      triggerToast(`👋 Selamat datang kembali, ${user.name}!`);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (err) {
      console.error('Logout error on server:', err);
    }
    setCurrentUser(null);
    setOrders([]);
    setChatSessions([]);
    localStorage.removeItem('hype_active_user');
    localStorage.removeItem('hype_auth_token');
    setView('catalog');
    triggerToast('🚪 Anda telah log out secara aman.');
  };

  const handleRegisterUser = (newUser: User) => {
    // Handled dynamically inside AccountSystem via Axios POST /register
  };

  // ── PRODUCT CRUD (ADMIN DELEGATE ACTIONS) ──
  const handleAddProduct = async (
    newP: Product,
    uploadData?: { imageFiles: File[]; primaryFileIndex: number } | null
  ) => {
    try {
      let payload: any = {
        brand: newP.brand,
        name: newP.name,
        model: newP.model,
        product_type: newP.productType,
        price: newP.price,
        category: newP.category,
        color: newP.color,
        icon: newP.icon,
        image_url: newP.imageUrl,
        material: newP.material,
        fit: newP.fit,
        description: newP.description,
        sizes: newP.sizes,
        stock: newP.stock,
      };

      if (uploadData && uploadData.imageFiles.length > 0) {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, val]) => {
          if (Array.isArray(val)) {
            val.forEach((v) => formData.append(`${key}[]`, v));
          } else if (val !== null && val !== undefined) {
            formData.append(key, String(val));
          }
        });
        uploadData.imageFiles.forEach((file) => {
          formData.append('images[]', file);
        });
        formData.append('primary_file_index', String(uploadData.primaryFileIndex));
        payload = formData;
      }

      const res = await api.post('/admin/products', payload);
      if (res.data && res.data.data) {
        const created = res.data.data;
        setProducts(prev => [created, ...prev]);
        triggerToast(`✨ Produk "${created.name}" berhasil ditambahkan!`);
      }
    } catch (err: any) {
      triggerToast('❌ Gagal tambah produk: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleUpdateProduct = async (
    updatedP: Product,
    uploadData?: {
      imageFiles: File[];
      primaryFileIndex: number;
      primaryExistingId: number | null;
      deletedImageIds: number[];
    } | null
  ) => {
    try {
      let payload: any = {
        brand: updatedP.brand,
        name: updatedP.name,
        model: updatedP.model,
        product_type: updatedP.productType,
        price: updatedP.price,
        category: updatedP.category,
        color: updatedP.color,
        icon: updatedP.icon,
        image_url: updatedP.imageUrl,
        material: updatedP.material,
        fit: updatedP.fit,
        description: updatedP.description,
        sizes: updatedP.sizes,
        stock: updatedP.stock,
      };

      let method = 'put';
      let url = `/admin/products/${updatedP.id}`;

      if (uploadData) {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, val]) => {
          if (Array.isArray(val)) {
            val.forEach((v) => formData.append(`${key}[]`, v));
          } else if (val !== null && val !== undefined) {
            formData.append(key, String(val));
          }
        });
        uploadData.imageFiles.forEach((file) => {
          formData.append('images[]', file);
        });
        formData.append('primary_file_index', String(uploadData.primaryFileIndex));
        if (uploadData.primaryExistingId !== null) {
          formData.append('primary_existing_id', String(uploadData.primaryExistingId));
        }
        uploadData.deletedImageIds.forEach((id) => {
          formData.append('deleted_image_ids[]', String(id));
        });
        formData.append('_method', 'PUT');
        payload = formData;
        method = 'post';
      }

      const res = await api({
        method,
        url,
        data: payload
      });

      if (res.data && res.data.data) {
        const updated = res.data.data;
        setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
        if (selectedProduct && selectedProduct.id === updated.id) {
          setSelectedProduct(updated);
        }
        triggerToast(`💾 Produk "${updated.name}" berhasil diperbarui!`);
      }
    } catch (err: any) {
      triggerToast('❌ Gagal update produk: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts(prev => prev.filter(p => p.id !== id));
      triggerToast(`🗑️ Rilisan telah dihapus dari kargo.`);
    } catch (err: any) {
      triggerToast('❌ Gagal hapus produk: ' + (err.response?.data?.message || err.message));
    }
  };

  // ── ORDER lifecycle dispatch (admin state tracking changer) ──
  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      const res = await api.put(`/admin/orders/${orderId}/status`, { status });
      if (res.data && res.data.data) {
        const updatedOrder = res.data.data;
        setOrders(prev => prev.map(o => o.id === orderId ? updatedOrder : o));
        triggerToast(`🚚 Status Order "${orderId}" diubah menjadi: ${status}`);
      }
    } catch (err: any) {
      triggerToast('❌ Gagal update status order: ' + (err.response?.data?.message || err.message));
    }
  };

  // ── REVIEWS moderation actions ──
  const handleAddReview = async (productId: number, newReview: ProductReview) => {
    if (newReview.id === 0) return false; // Avoid dummy review setups
    try {
      await api.post(`/products/${productId}/reviews`, {
        author: newReview.author,
        rating: newReview.rating,
        text: newReview.text,
      });
      // Refresh products list
      const prodRes = await api.get('/products');
      if (prodRes.data && prodRes.data.data) {
        setProducts(prodRes.data.data);
        const updatedProd = prodRes.data.data.find((p: any) => p.id === productId);
        if (updatedProd && selectedProduct && selectedProduct.id === productId) {
          setSelectedProduct(updatedProd);
        }
      }
      triggerToast('✨ Ulasan Anda berhasil ditambahkan!');
      return true;
    } catch (err: any) {
      triggerToast('❌ Gagal mengirim ulasan: ' + (err.response?.data?.message || err.message));
      return false;
    }
  };

  const handleDeleteReview = async (productId: number, reviewId: number) => {
    try {
      await api.delete(`/admin/products/${productId}/reviews/${reviewId}`);
      // Refresh products list
      const prodRes = await api.get('/products');
      if (prodRes.data && prodRes.data.data) {
        setProducts(prodRes.data.data);
        const updatedProd = prodRes.data.data.find((p: any) => p.id === productId);
        if (updatedProd && selectedProduct && selectedProduct.id === productId) {
          setSelectedProduct(updatedProd);
        }
      }
      triggerToast('🗑️ Ulasan berhasil dimoderasi / dihapus.');
    } catch (err: any) {
      triggerToast('❌ Gagal menghapus ulasan: ' + (err.response?.data?.message || err.message));
    }
  };

  // ── CUSTOMER SUPPORT TICKET DIALOGS & CHATBOT ──
  const handleSendMessage = async (text: string) => {
    try {
      await api.post('/chat/messages', { text });
      
      // Fetch the updated chat session (which includes the user message + automated chatbot message)
      const res = await api.get('/chat/session');
      if (res.data && res.data.data) {
        setChatSessions([res.data.data]);
      }
    } catch (err: any) {
      console.error('Gagal mengirim pesan chat:', err);
    }
  };

  // Admin reply chat session
  const handleAdminReplyToChat = async (email: string, text: string) => {
    const session = chatSessions.find(s => s.email === email);
    if (!session || !session.id) {
      triggerToast('❌ Sesi chat tidak valid.');
      return;
    }
    try {
      await api.post(`/admin/chats/${session.id}/reply`, { text });
      
      // Refresh all admin chat sessions
      const chatRes = await api.get('/admin/chats');
      if (chatRes.data && chatRes.data.data) {
        setChatSessions(chatRes.data.data);
      }
      triggerToast(`💬 Tanggapan live admin dikirim ke: ${email}`);
    } catch (err: any) {
      triggerToast('❌ Gagal mengirim balasan: ' + (err.response?.data?.message || err.message));
    }
  };

  // Find active chat messages matching user email
  const activeUserEmail = currentUser?.email || 'guest@hypemerch.id';
  const activeSession = chatSessions.find(s => s.email === activeUserEmail);
  const activeSessionMessages = activeSession ? activeSession.messages : [];

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleNavigate = (view: string) => {
    if (isAdminReviewer && (view === 'cart' || view === 'checkout')) {
      triggerToast('🔒 Checkout dinonaktifkan untuk akun admin.');
      return;
    }
    setView(view);
  };

  return (
    <div className="bg-[#f5f5f5] text-neutral-900 min-h-screen font-sans flex flex-col justify-between">
      
      {isAdminReviewer && currentView !== 'admin' && (
        <div className="bg-amber-500 text-black text-center py-2 px-4 text-xs font-bold uppercase tracking-wider">
          🛡️ Mode Review Admin — Anda dapat menjelajahi katalog, tidak dapat checkout atau pembayaran
        </div>
      )}

      {/* ── Navbar ── */}
      <Navbar
        currentView={currentView}
        currentSubView={currentSubView}
        setView={handleNavigate}
        setSubView={setSubView}
        cartCount={cartCount}
        wishlistCount={wishlist.size}
        currentUser={currentUser}
        isAdminReviewer={isAdminReviewer}
        setSearchQuery={setSearchQuery}
        searchQuery={searchQuery}
        onLogout={handleLogout}
      />

      <main className="flex-grow w-full transition-all">
          {currentView === 'catalog' && (
            <ProductCatalog
              products={products}
              coupons={coupons}
              onProductClick={(p) => { setSelectedProduct(p); setView('detail'); }}
              onAddToCart={handleAddToCart}
              isAdminReviewer={isAdminReviewer}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              currentSubView={currentSubView}
              setSubView={setSubView}
            />
          )}

          {currentView === 'detail' && selectedProduct && (
            <ProductDetail
              product={selectedProduct}
              allProducts={products}
              onBack={() => setView('catalog')}
              onProductClick={(p) => setSelectedProduct(p)}
              onAddToCart={handleAddToCart}
              isAdminReviewer={isAdminReviewer}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddReview={handleAddReview}
            />
          )}

          {currentView === 'cart' && !isAdminReviewer && (
            <Cart
              cart={cart}
              onUpdateQuantity={handleUpdateCartQuantity}
              onRemoveItem={handleRemoveCartItem}
              onBack={() => { setView('catalog'); setSubView('all_catalog'); }}
              onProceedToCheckout={() => { setView('checkout'); setSubView('chk_shipping'); }}
            />
          )}

          {currentView === 'checkout' && !isAdminReviewer && (
            <Checkout
              cart={cart}
              coupons={coupons}
              currentUser={currentUser}
              onBack={() => setView('cart')}
              onSubmitOrder={handleSubmitOrder}
              onClearCart={handleClearCart}
              setView={setView}
              setSubView={setSubView}
            />
          )}

          {currentView === 'account' && (
            <AccountSystem
              currentUser={currentUser}
              onLogin={handleLogin}
              onRegister={handleRegisterUser}
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              currentSubView={currentSubView}
              setSubView={setSubView}
            />
          )}

          {currentView === 'admin' && (
            <AdminPanel
              products={products}
              coupons={coupons}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onAddCoupon={handleAddCoupon}
              onUpdateCoupon={handleUpdateCoupon}
              onDeleteCoupon={handleDeleteCoupon}
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              chatSessions={chatSessions}
              onReplyToChat={handleAdminReplyToChat}
              onDeleteReview={handleDeleteReview}
              currentSubView={currentSubView}
              setSubView={setSubView}
            />
          )}

          {currentView === 'support' && (
            <CustomerSupport
              currentUser={currentUser}
              activeSessionMessages={activeSessionMessages}
              onSendMessage={handleSendMessage}
              currentSubView={currentSubView}
              setSubView={setSubView}
            />
          )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-[#1b1b26]/50 bg-[#09090e] py-12 px-4 font-sans text-xs sm:text-sm text-gray-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <span className="text-xl font-bold font-sans tracking-widest text-white block mb-3">
              HYPE<span className="text-amber-500 font-extrabold px-1 bg-amber-500/10 border border-amber-500/20 rounded ml-1">MERCH</span>
            </span>
            <p className="text-gray-500 text-xs leading-relaxed max-w-xs">
              Drop. Flex. Repeat. Rilis streetwear urban premium, diproduksi terbatas demi menjaga eksklusivitas gaya fashion Anda.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3 text-xs">Menu Navigasi</h4>
            <div className="flex flex-col gap-2 font-mono text-xs">
              <button onClick={() => { setView('catalog'); setSubView('home'); }} className="text-left text-gray-500 hover:text-white transition-colors cursor-pointer">Beranda</button>
              <button onClick={() => { setView('catalog'); setSubView('all_catalog'); }} className="text-left text-gray-500 hover:text-white transition-colors cursor-pointer">Katalog</button>
              <button onClick={() => { setView('catalog'); setSubView('new_arrivals'); }} className="text-left text-gray-500 hover:text-white transition-colors cursor-pointer">Baru Hadir</button>
              <button onClick={() => { setView('support'); setSubView('faq_catalog'); }} className="text-left text-gray-500 hover:text-white transition-colors cursor-pointer">Bantuan</button>
              <button onClick={() => { setView('account'); setSubView(currentUser ? 'dashboard' : 'login'); }} className="text-left text-gray-500 hover:text-white transition-colors cursor-pointer">Akun</button>
              {currentUser?.isAdmin && (
                <button onClick={() => { setView('admin'); setSubView('overview'); }} className="text-left text-gray-500 hover:text-white transition-colors cursor-pointer">Executive Panel</button>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3 text-xs">Layanan Pengiriman</h4>
            <div className="space-y-1.5 text-xs text-gray-500">
              <p>🚛 JNE Express Regular / OK</p>
              <p>⚡ J&T Express Regular</p>
              <p>📦 Sicepat SIUNTUNG / GOKIL</p>
              <p>🚀 HypeSend Instant Delivery Sameday</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3 text-xs">Helpdesk Hub</h4>
            <p className="text-xs text-gray-500 mb-2 leading-relaxed">
              Ada pertanyaan? Segera sapa bot asisten kami atau buka tiket bantuan personal. Kantor pusat Yogyakarta:
            </p>
            <span className="text-white hover:underline text-xs block font-mono">halo@hypemerch.id</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-[#1b1b2c]/30 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-600 gap-4">
          <p>© 2026 HYPEMERCH E-Commerce System inc. All rights reserved.</p>
          <div className="flex gap-4 font-mono text-[11px]">
            <button
              onClick={() => { setView('support'); setSubView('privacy_policy'); window.scrollTo(0, 0); }}
              className="hover:text-gray-400 cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => { setView('support'); setSubView('terms_of_service'); window.scrollTo(0, 0); }}
              className="hover:text-gray-400 cursor-pointer"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>

      {/* ── Global Animated Notification Toast Banner ── */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0c0c14] border border-amber-500 text-amber-500 text-xs px-4 py-3.5 rounded-lg shadow-2xl flex items-center gap-2 max-w-sm animate-slide-up pointer-events-auto font-sans font-bold">
          <span className="shrink-0 text-lg">💡</span>
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
