/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, ArrowUpDown, Flame, Star, Heart, Plus, Eye, CheckCircle2, Copy, Percent, Sparkles, RefreshCw, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Product, Coupon } from '../types';
import { getDiscountTypeLabel } from '../utils/couponCalculator';
import ProductImage from './ProductImage';

const customerReviews = [
  {
    id: 1,
    name: 'Kristian B.',
    username: '@kristian.b',
    initials: 'KB',
    avatarGradient: 'from-amber-400 to-orange-500',
    rating: 5,
    role: 'Verified Buyer',
    product: 'Shadow Collective Hoodie',
    comment: 'Gila, bahannya tebel banget dan beneran oversized boxy fit! Sablonannya premium banget, dicuci berkali-kali gak gampang pecah. Next drop wajib cop lagi!',
    date: '2 hari yang lalu'
  },
  {
    id: 2,
    name: 'Anissa Putri',
    username: '@anissa_putri',
    initials: 'AP',
    avatarGradient: 'from-purple-500 to-indigo-500',
    rating: 5,
    role: 'Verified Buyer',
    product: 'Urban Acid Wash Tee',
    comment: 'Suka banget sama detail cuttingan-nya. Pas dipakai nongkrong langsung kelihatan classy. Layanan delivery sameday Jogja juga cepet pol, cuma 4 jam langsung sampai depan rumah.',
    date: '1 minggu yang lalu'
  },
  {
    id: 3,
    name: 'Dhia Rafli',
    username: '@dhia.rafli',
    initials: 'DR',
    avatarGradient: 'from-emerald-400 to-teal-600',
    rating: 5,
    role: 'Verified Buyer',
    product: 'Palace Classic Cap',
    comment: 'Autentik & original. Palace classic cap-nya pas dicek emang legit. Pelayanan CS-nya ramah banget dan responsif. Recommended streetwear shop di Indonesia!',
    date: '3 hari yang lalu'
  },
  {
    id: 4,
    name: 'Fahmi H.',
    username: '@fahmi.hkm',
    initials: 'FH',
    avatarGradient: 'from-blue-500 to-cyan-500',
    rating: 4,
    role: 'Verified Buyer',
    product: 'HypeSend Oversized Tee',
    comment: 'Bahan kaosnya luar biasa lembut, jahitannya tegap dan rapi. Cutting boxy-nya pas banget di badan saya yang tinggi. Box package-nya juga niat banget estetiknya.',
    date: '5 hari yang lalu'
  }
];

interface ProductCatalogProps {
  products: Product[];
  coupons?: Coupon[];
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, size?: string) => void;
  isAdminReviewer?: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  wishlist: Set<number>;
  onToggleWishlist: (id: number) => void;
  currentSubView?: string;
  setSubView?: (v: string) => void;
}

export default function ProductCatalog({
  products,
  coupons = [],
  onProductClick,
  onAddToCart,
  isAdminReviewer = false,
  searchQuery,
  setSearchQuery,
  wishlist,
  onToggleWishlist,
  currentSubView = 'all_catalog',
  setSubView
}: ProductCatalogProps) {
  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('recommended');
  const [maxPrice, setMaxPrice] = useState<number>(1800000);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [showFiltersPanel, setShowFiltersPanel] = useState<boolean>(false);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Compare Tool States
  const [compareId1, setCompareId1] = useState<number>(1);
  const [compareId2, setCompareId2] = useState<number>(2);

  // Countdown timer for next drop
  const [timeLeft, setTimeLeft] = useState({ days: 6, hours: 20, minutes: 14, seconds: 42 });
  const [activeReviewIndex, setActiveReviewIndex] = useState<number>(0);

  const prevReview = () => {
    setActiveReviewIndex(prev => (prev === 0 ? customerReviews.length - 1 : prev - 1));
  };

  const nextReview = () => {
    setActiveReviewIndex(prev => (prev === customerReviews.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-play review carousel
  useEffect(() => {
    if (currentSubView !== 'home') return;
    const interval = setInterval(() => {
      setActiveReviewIndex(prev => (prev === customerReviews.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(interval);
  }, [currentSubView]);

  // Sync currentSubView category filters
  useEffect(() => {
    if (currentSubView === 'cat_tees') setSelectedCategory('tees');
    else if (currentSubView === 'cat_hoodies') setSelectedCategory('hoodies');
    else if (currentSubView === 'cat_accessories') setSelectedCategory('accessories');
    else if (currentSubView === 'cat_sneakers') setSelectedCategory('sneakers');
    else if (currentSubView === 'cat_headwear') setSelectedCategory('headwear');
    else if (currentSubView === 'all_catalog') setSelectedCategory('all');
    else if (currentSubView === 'wishlist') setSelectedCategory('all');
    else if (currentSubView === 'new_arrivals') setSelectedCategory('all');
  }, [currentSubView]);

  // Brands extracted dynamically
  const brands = ['all', ...Array.from(new Set(products.map(p => p.brand)))];

  // Rating counter
  const getAverageRating = (product: Product) => {
    if (!product.reviews || product.reviews.length === 0) return 4.5;
    const total = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    return parseFloat((total / product.reviews.length).toFixed(1));
  };

  // Filter & Sort Logic
  const filteredProducts = products
    .filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      let matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      const inPriceRange = p.price >= minPrice && p.price <= maxPrice;
      const inStockOk = !onlyInStock || p.stock > 0;
      if (currentSubView === 'new_arrivals') {
        return matchSearch && p.badge === 'new' && (selectedBrand === 'all' || p.brand === selectedBrand) && inPriceRange && inStockOk;
      }
      if (currentSubView === 'wishlist') {
        return matchSearch && wishlist.has(p.id) && (selectedBrand === 'all' || p.brand === selectedBrand) && inPriceRange && inStockOk;
      }
      if (currentSubView === 'flash_sale') {
        return matchSearch && p.oldPrice !== undefined && (selectedBrand === 'all' || p.brand === selectedBrand) && inPriceRange && inStockOk;
      }

      const matchBrand = selectedBrand === 'all' || p.brand === selectedBrand;
      const matchPrice = p.price >= minPrice && p.price <= maxPrice;
      const matchStock = !onlyInStock || p.stock > 0;
      return matchSearch && matchCategory && matchBrand && matchPrice && matchStock;
    })
    .sort((a, b) => {
      if (sortBy === 'low-high') return a.price - b.price;
      if (sortBy === 'high-low') return b.price - a.price;
      if (sortBy === 'rating') return getAverageRating(b) - getAverageRating(a);
      const scoreA = a.badge ? 2 : 0;
      const scoreB = b.badge ? 2 : 0;
      return scoreB - scoreA;
    });

  const handleNotifyMe = (e: React.FormEvent) => {
    e.preventDefault();
    setNotification('Terima kasih! Kami akan mengirimkan notifikasi via email saat Drop 001 dimulai.');
    setTimeout(() => setNotification(null), 5000);
  };

  const handleCatalogFilterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowFiltersPanel(false);
  };

  const handleCatalogFilterReset = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setMaxPrice(1800000);
    setMinPrice(0);
    setSortBy('recommended');
    setSearchQuery('');
    setOnlyInStock(false);
  };

  const handleQuickAdd = (product: Product) => {
    if (isAdminReviewer) return;
    const defaultSize = product.sizes[0] || 'One Size';
    onAddToCart(product, defaultSize);
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const compProduct1 = products.find(p => p.id === compareId1) || products[0];
  const compProduct2 = products.find(p => p.id === compareId2) || products[1] || products[0];

  const featuredProducts = products
    .filter(p => p.badge === 'new' || p.badge === 'hot' || p.oldPrice)
    .slice(0, 4);

  const heroProduct = products.find(p => p.badge === 'new') || products[0];

  return (
    <div className="bg-[#f5f5f5] text-neutral-900 min-h-screen">

      {/* ──────────────────────────────────────────────────────── */}
      {/* 1. HOME LANDING SUBVIEW RENDER */}
      {/* ──────────────────────────────────────────────────────── */}
      {currentSubView === 'home' && (
        <div className="animate-fade-in">
          {/* Full-bleed hero — Nike-style split layout */}
          <section className="relative min-h-[85vh] lg:min-h-[92vh] bg-[#0a0a0a] text-white overflow-hidden flex flex-col">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(ellipse 80% 60% at 70% 40%, ${heroProduct?.color || '#1a1a1a'}88 0%, transparent 55%), linear-gradient(135deg, #0a0a0a 0%, #1a1510 50%, #0a0a0a 100%)`,
              }}
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:5rem_5rem]" />

            <div className="relative flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-12 lg:py-16 flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
              <div className="flex-1 text-center lg:text-left z-10">
                <p className="text-[11px] uppercase tracking-[0.35em] text-amber-400 font-medium mb-4 animate-slide-up">
                  Drop Terbatas · Zero Restock
                </p>
                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight leading-[0.95] uppercase mb-6">
                  Define
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-600">
                    Your Street.
                  </span>
                </h1>
                <p className="text-neutral-400 text-sm lg:text-base max-w-md mx-auto lg:mx-0 mb-8 leading-relaxed">
                  Oversized box-fit, acid wash premium, dan kurasi brand autentik. Dibuat untuk urban culture — tidak untuk mass market.
                </p>
                <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                  <button
                    onClick={() => setSubView && setSubView('all_catalog')}
                    className="bg-white text-black hover:bg-neutral-200 transition-all text-xs font-bold uppercase tracking-[0.2em] py-4 px-8 rounded-full cursor-pointer"
                  >
                    Belanja Sekarang
                  </button>
                  <button
                    onClick={() => setSubView && setSubView('new_arrivals')}
                    className="border border-white/30 text-white hover:bg-white/10 transition-all text-xs font-bold uppercase tracking-[0.2em] py-4 px-8 rounded-full cursor-pointer"
                  >
                    Baru Hadir
                  </button>
                </div>
              </div>

              {heroProduct && (
                <div className="flex-1 relative w-full max-w-lg lg:max-w-xl aspect-square flex items-center justify-center">
                  <div
                    className="absolute inset-4 rounded-full blur-3xl opacity-50"
                    style={{ background: `radial-gradient(circle, ${heroProduct.color} 0%, transparent 70%)` }}
                  />
                  <button
                    onClick={() => onProductClick(heroProduct)}
                    className="relative z-10 group cursor-pointer"
                  >
                    <span className="text-[10rem] sm:text-[12rem] lg:text-[14rem] leading-none block transition-transform duration-500 group-hover:scale-105 drop-shadow-2xl">
                      {heroProduct.icon}
                    </span>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-5 py-2 text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                      {heroProduct.name} — Rp {heroProduct.price.toLocaleString('id-ID')}
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Scroll hint */}
            <div className="relative pb-8 flex justify-center">
              <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent" />
            </div>
          </section>

          {/* Category tiles — editorial large cards */}
          <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500 mb-2">Koleksi</p>
                <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight uppercase">
                  Shop by Category
                </h2>
              </div>
              <button
                onClick={() => setSubView && setSubView('all_catalog')}
                className="text-sm font-medium underline underline-offset-4 hover:text-amber-600 transition-colors cursor-pointer self-start sm:self-auto"
              >
                Lihat semua →
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              {[
                { id: 'cat_tees', label: 'T-Shirts', sub: 'Oversized fit', icon: '👕', accent: '#3b82f6' },
                { id: 'cat_hoodies', label: 'Hoodies', sub: 'Layer up', icon: '🧥', accent: '#8b5cf6' },
                { id: 'cat_sneakers', label: 'Sneakers', sub: 'Footwear', icon: '👟', accent: '#f97316' },
                { id: 'cat_headwear', label: 'Headwear', sub: 'Caps & more', icon: '🧢', accent: '#22c55e' },
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSubView && setSubView(cat.id)}
                  className="group relative aspect-[3/4] rounded-lg overflow-hidden bg-neutral-900 cursor-pointer text-left"
                >
                  <div
                    className="absolute inset-0 opacity-60 group-hover:opacity-80 transition-opacity duration-500"
                    style={{ background: `linear-gradient(160deg, ${cat.accent}33 0%, #0a0a0a 70%)` }}
                  />
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl lg:text-7xl opacity-90 group-hover:scale-110 transition-transform duration-500">
                    {cat.icon}
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-5 bg-gradient-to-t from-black/90 to-transparent">
                    <span className="text-[10px] uppercase tracking-widest text-neutral-400 block mb-0.5">{cat.sub}</span>
                    <span className="font-display text-lg lg:text-xl font-bold text-white uppercase tracking-wide">
                      {cat.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:gap-4 mt-3 lg:mt-4">
              <button
                onClick={() => setSubView && setSubView('cat_accessories')}
                className="relative h-32 lg:h-40 rounded-lg overflow-hidden bg-neutral-800 cursor-pointer group"
              >
                <span className="absolute inset-0 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform">🎒</span>
                <span className="absolute bottom-4 left-4 font-display font-bold text-white uppercase text-sm">Aksesoris</span>
              </button>
              <button
                onClick={() => setSubView && setSubView('flash_sale')}
                className="relative h-32 lg:h-40 rounded-lg overflow-hidden bg-red-600 cursor-pointer group hover:bg-red-500 transition-colors"
              >
                <span className="absolute bottom-4 left-4 font-display font-bold text-white uppercase text-sm">Sale — hingga 30% off</span>
                <Flame className="absolute top-4 right-4 text-white/80" size={28} />
              </button>
            </div>
          </section>

          {/* Featured drops */}
          {featuredProducts.length > 0 && (
            <section className="bg-white py-16 lg:py-20">
              <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500 mb-2">Pilihan Editor</p>
                    <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight uppercase">
                      Must-Cop Drops
                    </h2>
                  </div>
                  <button
                    onClick={() => setSubView && setSubView('new_arrivals')}
                    className="text-sm font-medium underline underline-offset-4 hover:text-amber-600 transition-colors cursor-pointer"
                  >
                    Semua rilisan baru →
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                  {featuredProducts.map(product => {
                    const rating = getAverageRating(product);
                    const isWishlisted = wishlist.has(product.id);
                    return (
                      <div
                        key={product.id}
                        className="group cursor-pointer"
                        onClick={() => onProductClick(product)}
                      >
                        <div className="relative aspect-square bg-neutral-100 rounded-lg overflow-hidden mb-3">
                          <ProductImage
                            imageUrl={product.imageUrl}
                            icon={product.icon}
                            color={product.color}
                            alt={product.name}
                            iconClassName="text-7xl group-hover:scale-105 transition-transform duration-300"
                            images={product.images}
                          />
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              onToggleWishlist(product.id);
                            }}
                            className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:scale-110 transition-transform cursor-pointer z-10"
                          >
                            <Heart size={14} className={isWishlisted ? 'fill-red-500 text-red-500' : 'text-neutral-400'} />
                          </button>
                          {product.badge && (
                            <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider bg-black text-white px-2 py-1 rounded">
                              {product.badge}
                            </span>
                          )}
                          <div className="absolute inset-x-0 bottom-0 p-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-black/60 to-transparent">
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                handleQuickAdd(product);
                              }}
                              className="flex-1 py-2 bg-white text-black text-[10px] font-bold uppercase rounded cursor-pointer"
                            >
                              + Keranjang
                            </button>
                          </div>
                        </div>
                        <p className="text-[10px] text-neutral-400 font-mono">{product.model}</p>
                        <p className="text-[11px] text-neutral-500 uppercase tracking-wider">{product.brand} · {product.productType}</p>
                        <h3 className="font-medium text-sm mt-0.5 line-clamp-1 group-hover:underline">{product.name}</h3>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm font-semibold">Rp {product.price.toLocaleString('id-ID')}</span>
                          <span className="text-xs text-amber-600 flex items-center gap-0.5">
                            <Star size={11} className="fill-amber-500" />
                            {rating}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Brand strip */}
          <section className="border-y border-neutral-200 bg-neutral-50 py-8 overflow-hidden">
            <div className="flex whitespace-nowrap animate-marquee text-neutral-400 font-display text-2xl lg:text-3xl font-bold tracking-[0.2em] uppercase">
              {['HYPEMERCH', 'PALACE', 'STÜSSY', 'KITH', 'HYPEMERCH', 'PALACE'].map((b, i) => (
                <span key={i} className="mx-8 lg:mx-12">
                  {b}
                </span>
              ))}
            </div>
          </section>

          {/* Verified Customer Reviews Carousel */}
          <section className="bg-[#fcfcfd] border-t border-neutral-100 py-20 lg:py-24 relative overflow-hidden">
            {/* Ambient light glow behind */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="text-center max-w-xl mx-auto mb-14">
                <p className="text-[10px] uppercase tracking-[0.3em] text-amber-600 font-mono font-bold mb-3">Testimoni</p>
                <h2 className="font-display text-3xl lg:text-4xl font-extrabold tracking-tight uppercase text-neutral-900">
                  Saksi Kultur Hype
                </h2>
                <p className="text-neutral-500 text-sm mt-2">
                  Apa kata mereka yang telah mengadopsi produk limited drop kami. Diulas langsung oleh komunitas streetwear terverifikasi.
                </p>
              </div>

              {/* Slider Container */}
              <div className="relative max-w-3xl mx-auto">
                <div className="overflow-hidden bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-10 shadow-xl shadow-neutral-100 relative">
                  
                  {/* Decorative big quote icon */}
                  <Quote className="absolute top-6 right-8 text-amber-500/5 w-24 h-24 pointer-events-none transform rotate-180" />

                  {/* Card Slide */}
                  <div className="relative min-h-[220px] flex flex-col justify-between">
                    <div>
                      {/* Rating Stars */}
                      <div className="flex text-amber-500 gap-0.5 mb-5">
                        {Array.from({ length: customerReviews[activeReviewIndex].rating }).map((_, i) => (
                          <Star key={i} size={15} className="fill-amber-500 text-amber-500" />
                        ))}
                      </div>

                      {/* Comment text */}
                      <p className="text-neutral-800 text-sm sm:text-base md:text-lg leading-relaxed font-medium italic mb-6">
                        "{customerReviews[activeReviewIndex].comment}"
                      </p>
                    </div>

                    {/* Author Meta */}
                    <div className="flex items-center justify-between border-t border-neutral-100 pt-5 mt-auto">
                      <div className="flex items-center gap-3.5">
                        {/* Avatar initials with dynamic gradient */}
                        <div className={`w-11 h-11 rounded-full bg-gradient-to-tr ${customerReviews[activeReviewIndex].avatarGradient} flex items-center justify-center text-white font-bold text-sm tracking-wide shadow-sm shadow-black/10`}>
                          {customerReviews[activeReviewIndex].initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-neutral-950">{customerReviews[activeReviewIndex].name}</span>
                            <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50 flex items-center gap-1">
                              ✓ {customerReviews[activeReviewIndex].role}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 text-xs text-neutral-500">
                            <span>{customerReviews[activeReviewIndex].username}</span>
                            <span>•</span>
                            <span className="font-mono text-[11px] text-amber-600 font-medium">{customerReviews[activeReviewIndex].product}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Date */}
                      <span className="text-xs text-neutral-400 font-medium hidden sm:inline">{customerReviews[activeReviewIndex].date}</span>
                    </div>
                  </div>

                </div>

                {/* Navigation Buttons */}
                <button
                  onClick={prevReview}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 sm:-translate-x-12 w-10 h-10 rounded-full bg-white border border-neutral-200 hover:border-neutral-400 text-neutral-700 hover:text-black flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer z-20"
                  aria-label="Ulasan sebelumnya"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={nextReview}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 sm:translate-x-12 w-10 h-10 rounded-full bg-white border border-neutral-200 hover:border-neutral-400 text-neutral-700 hover:text-black flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer z-20"
                  aria-label="Ulasan berikutnya"
                >
                  <ChevronRight size={18} />
                </button>

                {/* Dot Indicators */}
                <div className="flex justify-center gap-2 mt-8">
                  {customerReviews.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveReviewIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${activeReviewIndex === idx ? 'w-6 bg-amber-500' : 'w-1.5 bg-neutral-300 hover:bg-neutral-400'}`}
                      aria-label={`Pindah ke ulasan ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

            </div>
          </section>

          {/* Promo CTA */}
          <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
            <div className="bg-[#0a0a0a] text-white rounded-2xl p-8 lg:p-12 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-500/20 rounded-full">
                  <Percent className="text-amber-400" size={28} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-amber-400 mb-1">Member Exclusive</p>
                  <h3 className="font-display text-2xl lg:text-3xl font-bold uppercase tracking-tight">
                    Kupon HYPE50 — 50% Off
                  </h3>
                  <p className="text-neutral-400 text-sm mt-2 max-w-md">
                    Salin kode di checkout. Berlaku untuk koleksi pakaian tanpa minimum belanja.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSubView && setSubView('promo_hub')}
                className="shrink-0 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-[0.2em] py-4 px-8 rounded-full cursor-pointer transition-colors"
              >
                Klaim Sekarang
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* 2. FLASH SALE SUBVIEW RENDER */}
      {/* ──────────────────────────────────────────────────────── */}
      {currentSubView === 'flash_sale' && (
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-8">
        <div className="bg-[#12121a] text-white p-6 lg:p-10 rounded-2xl border border-[#1b1b26] mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="text-center max-w-xl mx-auto mb-6">
            <span className="bg-red-500/20 text-red-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-red-500/30 uppercase tracking-widest block w-max mx-auto mb-2 animate-pulse">
              🔥 Limited Flash Drop 🔥
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold font-sans mb-1 text-white">LIMITED HOURLY OUTLET</h1>
            <p className="text-slate-400 text-xs leading-relaxed">Produk streetwear premium dengan harga diskon khusus habis waktu. Dipesan terbatas tanpa rilis ulang.</p>
          </div>

          {/* Timer Display */}
          <div className="flex justify-center gap-2 max-w-sm mx-auto mb-6">
            {[
              { val: timeLeft.days, label: 'Hari' },
              { val: timeLeft.hours, label: 'Jam' },
              { val: timeLeft.minutes, label: 'Menit' },
              { val: timeLeft.seconds, label: 'Detik' }
            ].map((ti, idx) => (
              <div key={idx} className="bg-[#09090e] border border-[#1b1b2b] p-3 rounded-lg flex flex-col items-center flex-1">
                <span className="text-xl md:text-2xl font-mono font-extrabold text-red-500">
                  {ti.val.toString().padStart(2, '0')}
                </span>
                <span className="text-[9px] font-mono text-gray-500 mt-1 uppercase">{ti.label}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#1b1b26] pt-4 text-center text-xs font-mono text-slate-400">
            *Setiap akun dibatasi membeli maksimal 1 item per kategori Flash Sale.
          </div>
        </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* 3. PROMO HUB / COUPONS CLAIM SUBVIEW */}
      {/* ──────────────────────────────────────────────────────── */}
      {currentSubView === 'promo_hub' && (
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 mb-8">
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm text-center max-w-xl mx-auto mb-8">
            <Sparkles className="text-amber-500 mx-auto mb-3" size={28} />
            <h1 className="text-xl font-bold font-sans text-slate-800 mb-1">PUSAT PROMO & KUPON BELANJA</h1>
            <p className="text-slate-500 text-xs leading-relaxed">Salin kode kupon eksklusif di bawah ini dan terapkan di halaman Checkout untuk mendapatkan potongan instan.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(coupons.filter(c => c.isActive).length > 0
              ? coupons.filter(c => c.isActive)
              : [
                  { id: 'x1', code: 'HYPE50', description: 'Diskon 50%', discountType: 'percent' as const, discountValue: 50, minPurchase: 0, isActive: true, usedCount: 0 },
                ]
            ).map(coupon => {
              const discLabel =
                coupon.discountType === 'percent'
                  ? `${coupon.discountValue}% OFF`
                  : coupon.discountType === 'fixed'
                    ? `Rp ${coupon.discountValue.toLocaleString('id-ID')}`
                    : 'FREE ONGKIR';
              const typeLabel = getDiscountTypeLabel(coupon.discountType);
              const isCopied = copiedCode === coupon.code;
              return (
                <div key={coupon.code} className="bg-white border border-dashed border-slate-300 p-5 rounded-xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-amber-500 text-black text-[9px] font-bold font-mono px-2 py-0.5 rounded-bl">
                    {typeLabel}
                  </div>
                  <div>
                    <span className="text-xl font-black text-amber-500 font-mono block mb-1">{discLabel}</span>
                    <span className="font-extrabold text-sm text-slate-800 font-mono block tracking-tight mb-2">{coupon.code}</span>
                    <p className="text-slate-500 text-xs leading-relaxed">{coupon.description}</p>
                  </div>
                  <button
                    onClick={() => copyCoupon(coupon.code)}
                    className={`mt-4 py-2 w-full text-xs font-bold uppercase font-mono rounded flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isCopied 
                        ? 'bg-green-500 text-white' 
                        : 'bg-[#0f172a] text-white hover:bg-slate-800'
                    }`}
                  >
                    {isCopied ? (
                      <>✔ Berhasil Disalin</>
                    ) : (
                      <>
                        <Copy size={12} /> Salin Kode Kupon
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* 4. COMPARE TOOL SUBVIEW RENDER */}
      {/* ──────────────────────────────────────────────────────── */}
      {currentSubView === 'compare' && (
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 mb-8">
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm text-center max-w-xl mx-auto mb-8">
            <RefreshCw className="text-amber-500 mx-auto mb-3 animate-spin" size={26} style={{ animationDuration: '6s' }} />
            <h1 className="text-xl font-bold font-sans text-slate-800 mb-1">PRODUK Streetwear COMPARATOR</h1>
            <p className="text-slate-500 text-xs leading-relaxed">Bandingkan spesifikasi, bahan kain, ukuran, ketersediaan stok, dan rating produk streetwear HypeMerch secara berdampingan.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Pick Product 1 */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
              <label className="block text-xs font-mono text-slate-400 mb-2 uppercase">Pilih Produk Pertama:</label>
              <select
                value={compareId1}
                onChange={(e) => setCompareId1(+e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.brand} - {p.name}</option>
                ))}
              </select>
            </div>

            {/* Pick Product 2 */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
              <label className="block text-xs font-mono text-slate-400 mb-2 uppercase">Pilih Produk Kedua:</label>
              <select
                value={compareId2}
                onChange={(e) => setCompareId2(+e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.brand} - {p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Comparison Matrix Table */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden font-sans">
            <div className="grid grid-cols-3 bg-slate-900 text-white font-mono text-xs uppercase tracking-wider py-3.5 px-4 font-bold border-b border-slate-800">
              <div>Spesifikasi</div>
              <div>Produk #1</div>
              <div>Produk #2</div>
            </div>

            {[
              { label: 'Nama Rilisan', val1: compProduct1.name, val2: compProduct2.name, bold: true },
              { label: 'Brand Pembuat', val1: compProduct1.brand, val2: compProduct2.brand },
              { label: 'Kategori Gaya', val1: compProduct1.category.toUpperCase(), val2: compProduct2.category.toUpperCase() },
              { label: 'Harga Retail', val1: `Rp ${compProduct1.price.toLocaleString('id-ID')}`, val2: `Rp ${compProduct2.price.toLocaleString('id-ID')}`, colored: true },
              { label: 'Ukuran Tersedia', val1: compProduct1.sizes.join(', '), val2: compProduct2.sizes.join(', ') },
              { label: 'Status Sisa Stok', val1: `${compProduct1.stock} Potong`, val2: `${compProduct2.stock} Potong` },
              { label: 'Rata-Rata Rating', val1: `${getAverageRating(compProduct1)} ★`, val2: `${getAverageRating(compProduct2)} ★` },
              { label: 'Deskripsi Produk', val1: compProduct1.description, val2: compProduct2.description, small: true }
            ].map((row, idx) => (
              <div key={idx} className="grid grid-cols-3 py-3.5 px-4 border-b border-slate-100 text-xs leading-relaxed text-slate-700">
                <div className="font-mono font-bold uppercase text-[10px] text-slate-400">{row.label}</div>
                <div className={`${row.bold ? 'font-bold text-slate-950' : ''} ${row.colored ? 'font-bold font-mono text-amber-600' : ''} ${row.small ? 'text-[11px] text-slate-500' : ''}`}>
                  {row.val1}
                </div>
                <div className={`${row.bold ? 'font-bold text-slate-950' : ''} ${row.colored ? 'font-bold font-mono text-amber-600' : ''} ${row.small ? 'text-[11px] text-slate-500' : ''}`}>
                  {row.val2}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* 5. BRAND SHOWROOM SUBVIEW RENDER */}
      {/* ──────────────────────────────────────────────────────── */}
      {currentSubView === 'brands' && (
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 mb-8">
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm text-center max-w-xl mx-auto mb-8">
            <h1 className="text-xl font-bold font-sans text-slate-800 mb-1">BRAND SHOWROOM DIRECTORY</h1>
            <p className="text-slate-500 text-xs leading-relaxed">Jelajahi rilisan premium streetwear yang terbagi dari koleksi kustom orisinal HypeMerch maupun kurasi brand internasional.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { id: 'HYPEMERCH', desc: 'Urban Streetwear kustom karya desainer lokal berkelas dunia.', count: products.filter(p => p.brand === 'HYPEMERCH').length },
              { id: 'PALACE', desc: 'Streetwear skate ikonik keluaran London, Inggris.', count: products.filter(p => p.brand === 'PALACE').length },
              { id: 'STÜSSY', desc: 'Brand pelopor kultur pakaian selancar dan jalanan California.', count: products.filter(p => p.brand === 'STÜSSY').length },
              { id: 'KITH', desc: 'Siluet kontemporer estetik kurasi Ronnie Fieg New York.', count: products.filter(p => p.brand === 'KITH').length }
            ].map(b => (
              <button
                key={b.id}
                onClick={() => setSelectedBrand(b.id)}
                className={`bg-white border p-5 rounded-xl shadow-sm hover:shadow-md transition-all text-center flex flex-col justify-between items-center cursor-pointer ${
                  selectedBrand === b.id ? 'border-amber-500 ring-1 ring-amber-500' : 'border-slate-200'
                }`}
              >
                <div>
                  <span className="font-mono font-black text-lg block tracking-widest text-slate-800 mb-2">{b.id}</span>
                  <p className="text-slate-500 text-[11px] leading-relaxed mb-4">{b.desc}</p>
                </div>
                <span className="bg-slate-100 text-slate-600 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200">
                  {b.count} Rilisan
                </span>
              </button>
            ))}
          </div>

          {selectedBrand !== 'all' && (
            <div className="bg-amber-500/10 border border-amber-500/20 py-2.5 px-4 rounded-lg flex items-center justify-between text-xs font-mono text-amber-700">
              <span>Menampilkan koleksi khusus brand: <strong>{selectedBrand}</strong></span>
              <button onClick={() => setSelectedBrand('all')} className="underline hover:text-amber-900 font-bold">Tampilkan Semua</button>
            </div>
          )}
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* CATALOG GRID BLOCK (Shared by Catalog and Sub-views) */}
      {/* ──────────────────────────────────────────────────────── */}
      {currentSubView !== 'compare' && currentSubView !== 'promo_hub' && currentSubView !== 'home' && (
        <section className="py-6 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          
          {/* Form pencarian & filter katalog (Semantic HTML) */}
          <form
            onSubmit={handleCatalogFilterSubmit}
            onReset={handleCatalogFilterReset}
            className="border-b border-slate-200 pb-4 mb-6"
            aria-label="Pencarian dan filter produk katalog"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-4">
              <div className="flex-1">
                <span className="text-[10px] text-amber-600 font-mono tracking-wider block mb-0.5 uppercase">
                  {currentSubView === 'wishlist'
                    ? 'Wishlist Simpanan'
                    : currentSubView === 'new_arrivals'
                      ? 'Gaya Terbaru'
                      : currentSubView === 'flash_sale'
                        ? 'Hourly Deal'
                        : 'Katalog Koleksi'}
                </span>
                <h2 className="text-xl font-bold font-sans uppercase tracking-tight text-slate-800 mb-3">
                  {currentSubView === 'wishlist'
                    ? '❤️ Wishlist Saya'
                    : currentSubView === 'new_arrivals'
                      ? '✨ Rilisan Baru'
                      : currentSubView === 'flash_sale'
                        ? '⚡ Flash Sale drops'
                        : 'Semua Rilisan Streetwear'}
                </h2>
                <div className="relative max-w-md">
                  <label htmlFor="catalog-search" className="sr-only">
                    Cari di katalog
                  </label>
                  <Search className="absolute left-3 top-2.5 text-slate-400 pointer-events-none" size={14} />
                  <input
                    id="catalog-search"
                    name="catalogSearch"
                    type="search"
                    placeholder="Cari nama, brand, atau deskripsi..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFiltersPanel(!showFiltersPanel)}
                  className={`flex items-center gap-1.5 py-2 px-3 text-xs font-mono font-bold rounded-md border transition-all cursor-pointer ${
                    showFiltersPanel
                      ? 'border-amber-500 text-amber-500 bg-amber-500/5'
                      : 'border-slate-200 text-slate-600 hover:border-slate-400 bg-white'
                  }`}
                >
                  <SlidersHorizontal size={13} /> Saring ({filteredProducts.length})
                </button>

                <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-md text-xs font-mono text-slate-600">
                  <ArrowUpDown size={12} className="text-amber-500" />
                  <label htmlFor="catalog-sort" className="sr-only">
                    Urutkan produk
                  </label>
                  <select
                    id="catalog-sort"
                    name="sortBy"
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="bg-transparent border-none text-xs text-slate-700 focus:outline-none focus:ring-0 cursor-pointer"
                  >
                    <option value="recommended">Urutan: Rekomendasi</option>
                    <option value="low-high">Harga: Rendah ke Tinggi</option>
                    <option value="high-low">Harga: Tinggi ke Rendah</option>
                    <option value="rating">Rating: Bintang Terbanyak</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="py-2 px-4 text-xs font-mono font-bold rounded-md bg-[#0f172a] text-white hover:bg-slate-800 transition-colors shadow-sm cursor-pointer"
                >
                  Terapkan
                </button>
              </div>
            </div>

            {showFiltersPanel && (
              <fieldset className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm animate-slide-down">
                <legend className="text-xs font-mono font-bold uppercase tracking-widest text-slate-500 px-1 mb-4">
                  Panel Filter Lanjutan
                </legend>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div>
                    <p className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-2">
                      Brand Pembuat
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {brands.map(b => (
                        <label
                          key={b}
                          className={`flex items-center gap-1.5 py-1 px-2.5 rounded text-[11px] font-mono capitalize border cursor-pointer transition-all ${
                            selectedBrand === b
                              ? 'bg-[#0f172a] text-white font-bold border-slate-800'
                              : 'bg-slate-50 text-slate-500 border-slate-200 hover:text-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="brand"
                            value={b}
                            checked={selectedBrand === b}
                            onChange={() => setSelectedBrand(b)}
                            className="accent-amber-500"
                          />
                          {b === 'all' ? 'Semua Brand' : b}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="catalog-min-price" className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-2">
                      Harga Minimum (Rp)
                    </label>
                    <input
                      id="catalog-min-price"
                      name="minPrice"
                      type="number"
                      min={0}
                      max={2000000}
                      step={50000}
                      value={minPrice}
                      onChange={e => setMinPrice(+e.target.value)}
                      className="w-full border border-slate-200 rounded-md px-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label htmlFor="catalog-max-price" className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
                        Maksimum Budget
                      </label>
                      <span className="text-[11px] font-mono font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded">
                        Rp {maxPrice.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <input
                      id="catalog-max-price"
                      name="maxPrice"
                      type="range"
                      min={200000}
                      max={2000000}
                      step={50000}
                      value={maxPrice}
                      onChange={e => setMaxPrice(+e.target.value)}
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                    <div className="flex justify-between text-[9px] font-mono text-slate-400 mt-1">
                      <span>Rp 200.000</span>
                      <span>Rp 2.000.000</span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4">
                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        name="onlyInStock"
                        checked={onlyInStock}
                        onChange={e => setOnlyInStock(e.target.checked)}
                        className="accent-amber-500 rounded"
                      />
                      Hanya tampilkan produk yang masih ada stok
                    </label>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Gunakan berbagai tipe input (search, radio, number, range, checkbox, select) untuk menyaring koleksi.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="reset"
                        className="flex-1 py-2 bg-slate-50 hover:bg-red-50 border border-slate-200 text-red-500 font-mono text-[11px] rounded cursor-pointer transition-colors"
                      >
                        Reset Filter
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-black font-mono text-[11px] font-bold rounded cursor-pointer transition-colors shadow-sm"
                      >
                        Terapkan Filter
                      </button>
                    </div>
                  </div>
                </div>
              </fieldset>
            )}
          </form>

          {/* Catalog Pills Category filters (Only for general catalog view) */}
          {currentSubView === 'all_catalog' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-6 whitespace-nowrap scrollbar-none">
              {[
                { id: 'all', label: 'Semua Rilisan' },
                { id: 'tees', label: 'T-Shirts (Tees)' },
                { id: 'hoodies', label: 'Hoodies' },
                { id: 'sneakers', label: 'Sneakers' },
                { id: 'headwear', label: 'Caps' },
                { id: 'accessories', label: 'Aksesoris' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`py-2 px-3.5 rounded-md text-xs font-mono font-bold uppercase transition-all tracking-wider flex items-center gap-1.5 cursor-pointer ${
                    selectedCategory === tab.id
                      ? 'bg-[#0f172a] text-white shadow-sm scale-102 border border-slate-800'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  {tab.id === 'sneakers' && <Flame size={12} className="text-amber-500 animate-pulse" />}
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Search notification */}
          {searchQuery && (
            <div className="text-[11px] font-mono text-slate-500 mb-6 bg-white border border-slate-200 py-2 px-4 rounded flex items-center justify-between shadow-sm">
              <span>Hasil pencarian kata kunci: "<strong className="text-slate-800">{searchQuery}</strong>" ({filteredProducts.length} produk)</span>
              <button onClick={() => setSearchQuery('')} className="text-amber-600 hover:underline">Hapus</button>
            </div>
          )}

          {/* Grid display */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-slate-300 rounded-xl bg-white shadow-sm">
              <span className="text-3xl block mb-2">📦</span>
              <p className="font-mono text-slate-600 text-sm mb-1 uppercase font-bold">Produk Tidak Ditemukan</p>
              <p className="text-slate-400 text-xs max-w-xs mx-auto leading-relaxed">Tidak ada item streetwear yang cocok dengan kriteria saringan belanja kamu saat ini.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedBrand('all');
                  setMaxPrice(1800000);
                  setSearchQuery('');
                }}
                className="mt-4 py-2 px-4 bg-[#0f172a] text-white text-xs font-mono font-bold rounded hover:bg-slate-800 cursor-pointer shadow"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {filteredProducts.map(product => {
                const rating = getAverageRating(product);
                const isWishlisted = wishlist.has(product.id);

                return (
                  <div
                    key={product.id}
                    className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-amber-500/50 hover:shadow-xl hover:shadow-slate-100 transition-all duration-300 relative"
                  >
                    {/* Top Image Box */}
                    <div className="relative aspect-square w-full bg-slate-50 overflow-hidden border-b border-slate-100 select-none">
                      <ProductImage
                        imageUrl={product.imageUrl}
                        icon={product.icon}
                        color={product.color}
                        alt={product.name}
                        iconClassName="text-6xl group-hover:scale-110 transition-transform duration-300"
                        images={product.images}
                      />

                      {/* Stock Warning badge */}
                      {product.stock <= 8 && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[9px] font-bold font-mono uppercase bg-amber-500/10 text-amber-600 border border-amber-500/30 rounded">
                          SISA {product.stock}
                        </span>
                      )}

                      {/* New Badge */}
                      {product.badge && !product.oldPrice && (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[9px] font-extrabold font-mono uppercase bg-blue-50 text-blue-600 border border-blue-200 rounded">
                          {product.badge}
                        </span>
                      )}

                      {/* Sale badge */}
                      {product.oldPrice && (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[9px] font-extrabold font-mono uppercase bg-red-50 text-red-600 border border-red-200 rounded">
                          SALE %
                        </span>
                      )}

                      {/* Floating Hearts Actions */}
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleWishlist(product.id); }}
                        className="absolute bottom-2.5 right-2.5 z-20 p-2 bg-white border border-slate-200 rounded-full text-slate-400 hover:text-red-500 hover:border-red-500/40 transition-all pointer-events-auto shadow-sm cursor-pointer"
                      >
                        <Heart size={13} className={isWishlisted ? 'fill-red-500 text-red-500' : ''} />
                      </button>

                      {/* Hover Actions overlay */}
                      <div className="absolute inset-0 z-15 bg-[#07070f]/80 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2.5 transition-opacity duration-200">
                        <button
                          onClick={() => onProductClick(product)}
                          className="p-2.5 bg-white text-black hover:bg-slate-200 font-bold rounded hover:scale-105 transition-all text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Eye size={12} /> Detail
                        </button>
                        {product.stock > 0 && !isAdminReviewer && (
                          <button
                            onClick={() => handleQuickAdd(product)}
                            className="p-2.5 bg-amber-500 text-black hover:bg-amber-400 font-bold rounded hover:scale-105 transition-all text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Plus size={12} /> + Keranjang
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Info details down */}
                    <div className="p-4 flex-grow flex flex-col justify-between cursor-pointer" onClick={() => onProductClick(product)}>
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">{product.brand} · {product.productType}</span>
                          <div className="flex items-center gap-0.5 text-xs text-amber-500 font-mono">
                            <Star size={11} className="fill-amber-500" />
                            <span>{rating}</span>
                          </div>
                        </div>
                        
                        <p className="text-[9px] font-mono text-slate-400">{product.model}</p>
                        <h3 className="text-xs font-bold tracking-tight text-slate-800 line-clamp-1 group-hover:text-amber-600 transition-colors">
                          {product.name}
                        </h3>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold font-mono text-slate-900">
                            Rp {product.price.toLocaleString('id-ID')}
                          </span>
                          {product.oldPrice && (
                            <span className="text-[9px] font-mono text-slate-400 line-through">
                              Rp {product.oldPrice.toLocaleString('id-ID')}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-amber-600 font-semibold group-hover:underline">
                          Beli →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </section>
      )}

      {/* Upcoming drop — homepage footer CTA */}
      {currentSubView === 'home' && (
        <section className="bg-[#0a0a0a] text-white py-20 lg:py-28 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#f59e0b15_0%,transparent_60%)]" />
          <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
            <p className="text-[10px] uppercase tracking-[0.35em] text-amber-400 mb-3">Exclusive Drop</p>
            <h2 className="font-display text-4xl lg:text-6xl font-bold uppercase tracking-tight mb-4">
              Shadow Collective
            </h2>
            <p className="text-neutral-400 text-sm max-w-lg mx-auto mb-10 leading-relaxed">
              150 potong kaos sablon reflektif — rilis saat countdown berakhir. Daftar untuk akses early.
            </p>

            <div className="flex justify-center gap-3 lg:gap-4 max-w-md mx-auto mb-10">
              {[
                { val: timeLeft.days, label: 'Hari' },
                { val: timeLeft.hours, label: 'Jam' },
                { val: timeLeft.minutes, label: 'Menit' },
                { val: timeLeft.seconds, label: 'Detik' },
              ].map((ti, idx) => (
                <div key={idx} className="flex-1 bg-white/5 border border-white/10 rounded-lg py-4 backdrop-blur-sm">
                  <span className="text-2xl lg:text-3xl font-display font-bold tabular-nums">
                    {ti.val.toString().padStart(2, '0')}
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-neutral-500 block mt-1">{ti.label}</span>
                </div>
              ))}
            </div>

            {notification ? (
              <div className="max-w-md mx-auto bg-amber-500/10 border border-amber-500/30 text-amber-300 p-4 rounded-full text-sm flex items-center gap-2 justify-center">
                <CheckCircle2 size={16} /> {notification}
              </div>
            ) : (
              <form onSubmit={handleNotifyMe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  required
                  type="email"
                  placeholder="Email kamu"
                  className="flex-grow bg-white/5 border border-white/20 text-white text-sm px-5 py-3.5 rounded-full focus:outline-none focus:border-amber-500 placeholder-neutral-500"
                />
                <button
                  type="submit"
                  className="bg-white text-black hover:bg-neutral-200 text-xs font-bold uppercase tracking-[0.15em] px-8 py-3.5 rounded-full cursor-pointer transition-colors shrink-0"
                >
                  Notify Me
                </button>
              </form>
            )}
          </div>
        </section>
      )}

    </div>
  );
}
