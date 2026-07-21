/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowLeft, Star, Heart, Check, ShoppingBag, Send, ShieldAlert } from 'lucide-react';
import { Product, ProductReview } from '../types';
import ProductImage from './ProductImage';

interface ProductDetailProps {
  product: Product;
  allProducts: Product[];
  onBack: () => void;
  onProductClick?: (product: Product) => void;
  onAddToCart: (product: Product, selectedSize: string) => void;
  isAdminReviewer?: boolean;
  wishlist: Set<number>;
  onToggleWishlist: (id: number) => void;
  onAddReview: (productId: number, review: ProductReview) => Promise<boolean>;
}

export default function ProductDetail({
  product,
  allProducts,
  onBack,
  onProductClick,
  onAddToCart,
  isAdminReviewer = false,
  wishlist,
  onToggleWishlist,
  onAddReview,
}: ProductDetailProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'One Size');
  const [reviewAuthor, setReviewAuthor] = useState<string>('');
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewText, setReviewText] = useState<string>('');
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  const getAverageRating = () => {
    if (!product.reviews || product.reviews.length === 0) return 4.5;
    const total = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    return (total / product.reviews.length).toFixed(1);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewText.trim()) return;

    const newReview: ProductReview = {
      id: Date.now(),
      author: reviewAuthor.trim(),
      rating: reviewRating,
      text: reviewText.trim(),
      date: new Date().toISOString().split('T')[0]
    };

    const success = await onAddReview(product.id, newReview);
    if (success) {
      setReviewAuthor('');
      setReviewRating(5);
      setReviewText('');
      setReviewMessage('Review berhasil diposting! Terima kasih atas feedback Anda.');
      setTimeout(() => setReviewMessage(null), 5000);
    }
  };

  // Find related products (same category, different ID)
  const related = allProducts
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const isWishlisted = wishlist.has(product.id);

  return (
    <div className="bg-[#f8fafc] text-slate-800 py-12 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* Navigation Bar Back */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-600 hover:text-amber-500 mb-8 cursor-pointer transition-colors"
        >
          <ArrowLeft size={14} /> Kembali ke Katalog
        </button>

        {/* Product split view */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white shadow-sm border border-slate-200/80 rounded-xl p-6 sm:p-10 mb-12">
          
          {/* Left panel: Emoji Display Canvas */}
          <div className="relative aspect-square w-full bg-slate-50 border border-slate-100 rounded-lg overflow-hidden select-none group">
            <ProductImage
              imageUrl={product.imageUrl}
              icon={product.icon}
              color={product.color}
              alt={product.name}
              iconClassName="text-9xl transform group-hover:scale-105 transition-transform duration-300"
              images={product.images}
            />

            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 text-xs font-mono font-bold bg-[#141d2f]/10 text-indigo-600 border border-indigo-100 uppercase tracking-wider rounded">
                ⚡ {product.badge}
              </span>
            )}
            
            <button
              onClick={() => onToggleWishlist(product.id)}
              className="absolute bottom-4 right-4 p-3 bg-white border border-slate-200 hover:border-red-500/50 hover:bg-slate-50 rounded-full transition-all shadow-sm active:scale-90"
            >
              <Heart size={18} className={isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'} />
            </button>
          </div>

          {/* Right panel: Data display */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono font-bold text-amber-600 uppercase tracking-widest block mb-1">
                {product.brand}
              </span>
              <p className="text-[10px] font-mono text-slate-400 mb-1">
                Model: <span className="text-slate-600 font-bold">{product.model}</span> · {product.productType}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4 font-sans uppercase text-slate-900">
                {product.name}
              </h1>

              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { label: 'Bahan', val: product.material },
                  { label: 'Fit', val: product.fit },
                  { label: 'Kategori', val: product.category },
                ].map(spec => (
                  <span
                    key={spec.label}
                    className="text-[10px] font-mono bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full text-slate-600"
                  >
                    {spec.label}: <strong className="text-slate-800">{spec.val}</strong>
                  </span>
                ))}
              </div>

              {/* Star Rating summary inline */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex text-amber-500">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star 
                      key={star} 
                      size={14} 
                      className={star <= Math.round(Number(getAverageRating())) ? 'fill-amber-500 text-amber-500' : 'text-slate-200'} 
                    />
                  ))}
                </div>
                <span className="text-xs font-mono font-bold text-slate-600">
                  {getAverageRating()} ({product.reviews.length} reviews)
                </span>
                <span className="text-xs text-slate-300 font-mono">|</span>
                <span className="text-xs font-mono text-green-600 font-bold bg-green-50 px-2.5 py-0.5 rounded-full border border-green-200">
                  {product.stock > 0 ? 'READY STOCK' : 'OUT OF STOCK'}
                </span>
              </div>

              {/* Product price display card */}
              <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-lg mb-6">
                <span className="text-[10px] text-slate-400 font-mono block mb-1">HARGA RILIS:</span>
                <div className="flex items-baseline gap-3.5">
                  <span className="text-3xl font-mono font-black text-slate-950">
                    Rp {product.price.toLocaleString('id-ID')}
                  </span>
                  {product.oldPrice && (
                    <span className="text-sm font-mono text-slate-400 line-through">
                      Rp {product.oldPrice.toLocaleString('id-ID')}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6 font-sans">
                {product.description}
              </p>

              {/* Size Select section */}
              <div className="mb-8">
                <span className="text-xs font-mono font-bold text-amber-600 uppercase tracking-wider block mb-3">
                  PILIH UKURAN (SIZE):
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(sz => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-12 py-2 px-3 border text-xs font-mono font-bold rounded uppercase transition-all flex items-center justify-center gap-1.5 ${
                        selectedSize === sz
                          ? 'bg-amber-500 text-black border-amber-500 font-black'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {sz}
                      {selectedSize === sz && <Check size={12} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Checkout Quick Button actions */}
            <div className="pt-6 border-t border-slate-100 flex flex-col gap-3">
              {isAdminReviewer && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded font-medium">
                  🛡️ Mode Review Admin — tombol beli dinonaktifkan. Gunakan panel Admin untuk kelola toko.
                </p>
              )}
              <div className="flex gap-4">
              {product.stock > 0 && !isAdminReviewer ? (
                <button
                  onClick={() => onAddToCart(product, selectedSize)}
                  className="flex-grow flex items-center justify-center gap-2 py-4 bg-[#09090e] hover:bg-slate-800 active:scale-98 transition-all text-xs font-bold uppercase font-sans tracking-widest text-white rounded-md cursor-pointer shadow-md hover:shadow-lg"
                >
                  <ShoppingBag size={15} /> TAMBAH KE KERANJANG
                </button>
              ) : product.stock > 0 && isAdminReviewer ? (
                <div className="flex-grow py-4 bg-slate-100 border border-slate-200 text-slate-400 text-xs font-bold uppercase text-center rounded-md">
                  Checkout Dinonaktifkan (Admin)
                </div>
              ) : (
                <div className="flex-grow flex items-center justify-center gap-2 py-4 bg-slate-100 border border-slate-200 text-slate-400 text-xs font-bold uppercase rounded-md font-mono">
                  <ShieldAlert size={15} /> STOK HABIS / SOLDOUT
                </div>
              )}
              </div>
            </div>

          </div>

        </div>

        {/* Reviews Sub-section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-12">
          
          {/* Reviews List block (8 columns) */}
          <div className="lg:col-span-7 bg-white shadow-sm border border-slate-200/80 rounded-xl p-6 sm:p-8">
            <h3 className="text-xl font-bold uppercase mb-6 font-sans border-b border-slate-100 pb-3 text-slate-900">
              Saksi Konsumen ({product.reviews.length})
            </h3>

            {product.reviews.length === 0 ? (
              <div className="text-center py-12 text-slate-400 font-mono text-xs">
                Belum ada review untuk produk ini. Jadilah pembeli pertama yang memberikan kesan!
              </div>
            ) : (
              <div className="space-y-6 max-h-120 overflow-y-auto pr-2">
                {product.reviews.map(rev => (
                  <div key={rev.id} className="bg-slate-50 border border-slate-100 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs font-bold block text-slate-800">{rev.author}</span>
                        <span className="text-[10px] font-mono text-slate-400">{rev.date}</span>
                      </div>
                      
                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            size={11} 
                            className={i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 font-sans italic leading-relaxed">
                      "{rev.text}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Review adding action form (5 columns) */}
          <div className="lg:col-span-5 bg-white shadow-sm border border-slate-200/80 rounded-xl p-6 sm:p-8">
            <h3 className="text-xl font-bold uppercase mb-4 font-sans text-slate-900">
              Beri Ulasan Kamu
            </h3>
            <p className="text-[11px] font-mono text-amber-600/80 uppercase block mb-6">
              Bagikan pengalamanmu memakai rilisan eksklusif ini.
            </p>

            {reviewMessage && (
              <div className="bg-green-50 border border-green-200 text-green-600 text-xs px-3.5 py-2.5 rounded mb-4">
                {reviewMessage}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              
              {/* Star review select input */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-2">Rating Kamu:</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(rt => (
                    <button
                      type="button"
                      key={rt}
                      onClick={() => setReviewRating(rt)}
                      className={`p-1 bg-white border border-slate-200 rounded transition-all text-amber-500 hover:scale-105 active:scale-95`}
                    >
                      <Star size={20} className={rt <= reviewRating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Author name input */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">Nama Kamu (Author):</label>
                <input
                  required
                  type="text"
                  placeholder="Misal: Fahmi H."
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-xs text-slate-800 p-3 rounded focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Feedback comment box */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-sans">Kesan / Feedback:</label>
                <textarea
                  required
                  placeholder="Bahan bajunya luar biasa lembut, jahitannya tegap..."
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-xs text-slate-800 p-3 rounded focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 resize-none font-sans"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#09090e] text-white hover:bg-slate-800 transition-colors text-xs font-bold uppercase tracking-wider font-mono rounded flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg"
              >
                <Send size={12} /> Post Ulasan Saya
              </button>

            </form>
          </div>

        </div>

        {/* Related Products Grid */}
        {related.length > 0 && (
          <div className="border-t border-slate-200/80 pt-12">
            <h3 className="text-2xl font-black font-sans uppercase mb-8 text-slate-900">Pencocokan Gaya Lainnya</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map(p => (
                <div
                  key={p.id}
                  onClick={() => onProductClick?.(p)}
                  className="bg-white border border-slate-200 hover:shadow-md hover:border-amber-500/20 p-4 rounded-lg cursor-pointer group transition-all"
                >
                  <div className="aspect-square bg-slate-50 rounded mb-3 overflow-hidden relative select-none">
                    <ProductImage imageUrl={p.imageUrl} icon={p.icon} color={p.color} alt={p.name} iconClassName="text-5xl" images={p.images} />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{p.model}</span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">{p.brand}</span>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-amber-600 truncate mb-1">{p.name}</h4>
                  <span className="text-xs font-mono text-amber-600 font-bold">Rp {p.price.toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
